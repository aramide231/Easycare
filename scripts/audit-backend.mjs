import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

// Trace the backend branch before checking controls, so preview-only modules stay out of the inventory.
const { options } = ts.parseJsonConfigFileContent(JSON.parse(fs.readFileSync("tsconfig.app.json", "utf8")), ts.sys, process.cwd());
const fields = [], files = new Set(), routes = [], controls = [], links = [], calls = [], findings = [];
const tag = n => ts.isJsxElement(n) ? n.openingElement : ts.isJsxSelfClosingElement(n) ? n : null;
const attr = (el, key) => el.attributes.properties.find(p => p.name?.text === key);
const value = (el, key) => attr(el, key)?.initializer?.text;
function branch(n) {
  if (!n) return;
  const test = n.getText().replace(/[()\s]/g, "");
  return test === "IS_DEMO" ? false : test === "!IS_DEMO" ? true : undefined;
}
function scan(file) {
  const name = path.relative(process.cwd(), file).replaceAll("\\", "/");
  if (!name.startsWith("src/") || files.has(name) || !/\.tsx?$/.test(name)) return;
  files.add(name);
  const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const imports = new Map(), used = new Set(), specs = new Set();
  const line = n => name + ":" + (source.getLineAndCharacterOfPosition(n.getStart()).line + 1);
  function visit(n, parent = "", form = false) {
    if (ts.isImportDeclaration(n)) {
      const clause = n.importClause;
      if (!clause || clause.isTypeOnly) return;
      const spec = n.moduleSpecifier.text;
      if (clause.name) imports.set(clause.name.text, spec);
      for (const item of clause.namedBindings?.elements ?? []) if (!item.isTypeOnly) imports.set(item.name.text, spec);
      if (clause.namedBindings?.name) imports.set(clause.namedBindings.name.text, spec);
      return;
    }
    if (ts.isExportDeclaration(n) && n.moduleSpecifier) specs.add(n.moduleSpecifier.text);
    if (ts.isIdentifier(n)) used.add(n.text);
    if (ts.isConditionalExpression(n) && branch(n.condition) !== undefined)
      return visit(branch(n.condition) ? n.whenTrue : n.whenFalse, parent, form);
    if (ts.isIfStatement(n) && branch(n.expression) !== undefined) {
      const child = branch(n.expression) ? n.thenStatement : n.elseStatement;
      if (child) visit(child, parent, form);
      return;
    }
    if (ts.isBinaryExpression(n) && branch(n.left) !== undefined &&
        (n.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && !branch(n.left) ||
         n.operatorToken.kind === ts.SyntaxKind.BarBarToken && branch(n.left))) return;
    if (ts.isVariableDeclaration(n) && n.initializer?.getText().startsWith("lazy(") && ts.isIdentifier(n.name)) {
      const spec = n.initializer.getText().match(/import\(["']([^"']+)/)?.[1];
      if (spec) { imports.set(n.name.text, spec); return; }
    }
    if (ts.isCallExpression(n)) {
      const fn = n.expression.getText(), arg = n.arguments[0];
      if (fn === "import" && arg?.text) specs.add(arg.text);
      if (["apiFetch", "fetch", "apiDownload"].includes(fn)) calls.push([line(n), arg?.getText()]);
      if (fn === "navigate" && arg?.text?.startsWith("/")) links.push([line(n), arg.text]);
    }
    const el = tag(n), kind = el?.tagName.getText();
    if (kind === "Route") {
      const part = value(el, "path");
      if (part) parent = part.startsWith("/") ? part : parent + "/" + part;
      if (part || attr(el, "index")) routes.push([parent, line(n), attr(el, "element")?.initializer?.getText().replace(/\s+/g, " ")]);
    }
    if (["input", "select", "textarea", "FormField"].includes(kind))
      fields.push([line(n), kind, value(el, "name"), value(el, "type")]);
    if (["button", "Button", "form", "a", "Link", "NavLink"].includes(kind)) {
      const props = el.attributes.properties.map(p => p.name?.text ?? "...");
      const row = [line(n), kind, props, n.getText().replace(/\s+/g, " ").slice(0, 180)];
      controls.push(row);
      const trigger = tag(n.parent)?.tagName.getText() === "DropdownMenuTrigger" && attr(tag(n.parent), "asChild");
      if (!trigger && !props.includes("...") && ((kind === "button" || kind === "Button") && !props.some(p => ["onClick","onPointerDown","onMouseDown","asChild","form","disabled"].includes(p)) &&
          (!form || value(el, "type") === "button") || kind === "form" && !props.includes("onSubmit") && !props.includes("action") ||
          kind === "a" && (!attr(el, "href") || value(el, "href") === "#") && !attr(el, "onClick"))) findings.push(row);
      if (kind === "form") form = true;
    }
    if (el && value(el, "to")?.startsWith("/")) links.push([line(n), value(el, "to")]);
    ts.forEachChild(n, c => visit(c, parent, form));
  }
  visit(source);
  for (const id of used) if (imports.has(id)) specs.add(imports.get(id));
  for (const spec of specs) {
    if (!spec.startsWith(".") && !spec.startsWith("@")) continue;
    const resolved = ts.resolveModuleName(spec, file, options, ts.sys).resolvedModule;
    if (resolved) scan(resolved.resolvedFileName);
  }
}
scan(path.resolve("src/main.tsx"));
const unmatched = links.filter(([, url]) => !routes.some(([route]) => route !== "*" &&
  new RegExp("^" + route.replace(/:[^/]+/g, "[^/]+") + "/?$", "i").test(url.split(/[?#]/)[0])));
const report = { files: [...files].sort(), routes, controls, fields, calls, links, unmatched, findings };
console.log(Object.fromEntries(Object.entries(report).map(([key, items]) => [key, items.length])));
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(report, null, 2));
else console.log({ unmatched, findings });
