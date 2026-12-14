import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { loadSource } from "./source-loader.mjs";

const storage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = { localStorage: storage, sessionStorage: storage };
const originalFetch = globalThis.fetch;
const { useAuthStore } = loadSource("src/store/useAuthStore.ts");
const { setCsrfToken } = loadSource("src/api/client/apClient.ts");
const { isModuleAllowed } = loadSource("src/lib/authRoutes.ts");
const { listDepartments, listStaffDirectory, getAccessCatalog } = loadSource("src/api/staff.ts");
const { setNotificationRead } = loadSource("src/api/notifications.ts");
const { cancelReminder } = loadSource("src/api/reminders.ts");

function session() {
  useAuthStore.getState().setUser({ id: 1, department: null, is_active: true, roles: [{ code: "admin" }], permissions: [] }, Date.now() + 60_000);
  setCsrfToken("test-csrf");
}

afterEach(() => {
  useAuthStore.getState().clearAuth();
  globalThis.fetch = originalFetch;
});

test("administration routes require their matching backend permissions", () => {
  for (const [page, permission] of [
    ["all-staffs", "staff.view_any"], ["active-staffs", "staff.view_department"],
    ["departments", "reference-data.view"], ["permissions", "authorization.view"],
    ["user-account", "staff.manage"], ["notifications", "notifications.view"], ["set-reminder", "reminders.view"],
  ]) {
    const path = "/administrative/" + page;
    assert.equal(isModuleAllowed(path, ["admin"], []), false);
    assert.equal(isModuleAllowed(path, [], [permission]), true);
  }
  assert.equal(isModuleAllowed("/administrative", ["admin"]), true);
  assert.equal(isModuleAllowed("/administrative/departments", ["administrative"], [], true), true);
  assert.equal(isModuleAllowed("/administrative/departments", ["doctor"], ["reference-data.view"], true), false);
});

test("directory and department searches use their own endpoints and saved pagination", async () => {
  session();
  const paths = [];
  globalThis.fetch = async (request, options) => {
    const url = new URL(request, "http://localhost");
    paths.push(url.pathname);
    assert.equal(options.cache, "no-store");
    if (!url.pathname.endsWith("access-control")) {
      assert.equal(url.searchParams.get("q"), "Staff & Care");
      assert.equal(url.searchParams.get("page"), "2");
      return Response.json({ data: [], meta: { current_page: 2, last_page: 3, total: 45 } });
    }
    return Response.json({ data: { roles: [], permissions: [] } });
  };
  assert.equal((await listStaffDirectory("Staff & Care", 2)).meta.total, 45);
  assert.equal((await listDepartments("Staff & Care", 2)).meta.last_page, 3);
  await getAccessCatalog();
  assert.deepEqual(paths, ["/api/v1/staff", "/api/v1/departments", "/api/v1/access-control"]);
});

test("notification and reminder updates require versioned confirmations", async () => {
  session();
  const message = { id: 7, version: 3, is_read: false };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/notifications/7/read");
    assert.equal(options.headers.get("Idempotency-Key"), "notification-write");
    assert.deepEqual(JSON.parse(options.body), { version: 3 });
    return Response.json({ data: { ...message, version: 4, is_read: true } });
  };
  assert.equal((await setNotificationRead(message, "notification-write")).data.is_read, true);

  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/reminders/12/cancel");
    assert.equal(options.headers.get("Idempotency-Key"), "reminder-write");
    assert.deepEqual(JSON.parse(options.body), { version: 2 });
    return Response.json({ data: { id: 12, version: 2, is_active: false } });
  };
  await assert.rejects(cancelReminder({ id: 12, version: 2, is_active: true }, "reminder-write"),
    (error) => error.code === "invalid_response");
});
