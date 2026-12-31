import assert from "node:assert/strict";
import { test } from "node:test";
import { loadSource } from "./source-loader.mjs";

const config = "src/modules/administrative/layouts/config/adminNavItems";
const nav = loadSource(config);
const { isModuleAllowed } = loadSource("src/lib/authRoutes");
const visible = (roles, permissions) => nav.NAV_SECTIONS.flatMap(({ items }) => items)
  .filter(({ link }) => isModuleAllowed(link, roles, permissions)).map(({ link }) => link);

test("every administrative menu page has one active link and a matching breadcrumb", () => {
  const items = nav.NAV_SECTIONS.flatMap(({ items }) => items);
  assert.equal(new Set(items.map(({ link }) => link)).size, items.length);
  for (const { label, link } of items) {
    assert.deepEqual(items.filter((item) => nav.isNavActive(item.link, link)).map((item) => item.link), [link]);
    if (link !== "/administrative") assert.equal(nav.adminBreadcrumb(link)?.page, label);
  }
  assert.deepEqual(nav.adminBreadcrumb("/administrative/notifications/"), { section: null, page: "Notifications" });
  assert.equal(nav.adminBreadcrumb("/administrative"), null);
});

test("the administrative menu lists only pages the account can open", () => {
  assert.deepEqual(visible(["admin"], ["staff.manage", "audit.view"]), [
    "/administrative", "/administrative/all-staffs", "/admin/users", "/administrative/user-account",
    "/administrative/attendance", "/administrative/help-desk", "/admin/audit",
  ]);
  assert.deepEqual(visible(["nurse"], ["files.view_own"]), ["/admin/files"]);
  assert.deepEqual(visible(["nurse"], ["locations.view"]), ["/admin/wards"]);
  assert.ok(!visible(["admin"], ["staff.manage"]).includes("/admin/wards"));
  assert.ok(!visible(["admin"], ["patients.view", "encounters.view"]).includes("/administrative/ante-natal-logs"));
  assert.ok(visible(["admin"], ["patients.view", "encounters.view", "care.view"]).includes("/administrative/ante-natal-logs"));
});

test("the demo menu leaves out pages that need saved records", () => {
  const links = loadSource(config, "demo").NAV_SECTIONS.flatMap(({ items }) => items).map(({ link }) => link);
  for (const link of ["/admin/users", "/admin/wards", "/admin/audit", "/admin/files", "/administrative/help-desk"]) assert.ok(!links.includes(link));
});
