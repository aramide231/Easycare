import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSource } from "./source-loader.mjs";

const { accessLabel, accessRoles, changeTitle, departmentTitles, heldTitle, titledDepartments } = loadSource("src/lib/staffRoles.ts");
const role = (code, type, title, department = null, access = null) => ({ code, type, title, department, access, name: title, assignable: true });
const options = {
  departments: [{ id: 1, code: "doctor", name: "Clinician" }, { id: 2, code: "finance", name: "Finance & Account" }, { id: 3, code: "old", name: "Old" }],
  roles: [
    role("doctor", "access", "Medical"), role("admin", "access", "Administration"),
    role("title.cardiologist", "title", "Cardiologist", "doctor", "doctor"),
    role("title.urologist", "title", "Urologist", "doctor", "doctor"),
    role("title.cashier", "title", "Cashier", "finance"),
  ],
};

test("only the chosen department's titles are offered", () => {
  assert.deepEqual(departmentTitles(options, 1).map(({ code }) => code), ["title.cardiologist", "title.urologist"]);
  assert.deepEqual(departmentTitles(options, null), []);
  assert.deepEqual(titledDepartments(options).map(({ id }) => id), [1, 2]);
  assert.deepEqual(accessRoles(options).map(({ code }) => code), ["doctor", "admin"]);
});

test("titles state the access they give", () => {
  assert.equal(accessLabel(options.roles, options.roles[2]), "Medical access");
  assert.equal(accessLabel(options.roles, options.roles[4]), "No access yet");
});

test("changing a title replaces its access and keeps unrelated access", () => {
  const held = ["admin", "doctor", "title.cardiologist"];
  assert.equal(heldTitle(options, held).code, "title.cardiologist");
  assert.deepEqual(changeTitle(options, held, "title.cashier"), ["admin", "title.cashier"]);
  assert.deepEqual(changeTitle(options, held, "title.urologist"), ["admin", "title.urologist", "doctor"]);
  assert.deepEqual(changeTitle(options, held, ""), ["admin"]);
  assert.deepEqual(changeTitle(options, ["doctor"], "title.cashier"), ["doctor", "title.cashier"]);
});
