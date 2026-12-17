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
const { setNotificationRead, snoozeNotification } = loadSource("src/api/notifications.ts");
const { cancelReminder, reminderRecipients, updateReminder } = loadSource("src/api/reminders.ts");
const { saveAttendance, sendHelpDeskRequest, closeHelpDeskRequest } = loadSource("src/api/staffWorkflows.ts");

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
    ["attendance", "staff.manage"], ["help-desk", "staff.manage"],
  ]) {
    const path = "/administrative/" + page;
    assert.equal(isModuleAllowed(path, ["admin"], []), false);
    assert.equal(isModuleAllowed(path, [], [permission]), true);
  }
  assert.equal(isModuleAllowed("/administrative", ["admin"]), true);
  assert.equal(isModuleAllowed("/administrative/departments", ["administrative"], [], true), true);
  assert.equal(isModuleAllowed("/administrative/departments", ["doctor"], ["reference-data.view"], true), false);
});

test("staff clock-out and help desk writes validate the identity and version of saved records", async () => {
  session();
  const time = "2026-12-15T10:00:00Z";
  const shift = { id: 31, user_id: 1, clock_in_at: time, clock_out_at: time, version: 2 };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/attendance/clock-out");
    assert.equal(options.headers.get("Idempotency-Key"), "test-clock-out-key");
    assert.deepEqual(JSON.parse(options.body), { attendance_id: 31 });
    return Response.json({ data: shift });
  };
  assert.equal((await saveAttendance(1, 31, "test-clock-out-key")).clock_out_at, time);
  await assert.rejects(saveAttendance(2, 31, "test-clock-out-key"), { code: "invalid_response" });

  const request = { id: 41, user_id: 1, version: 1, kind: "restriction", status: "pending", message: null, response: null };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/help-desk/restrictions");
    assert.deepEqual(JSON.parse(options.body), {});
    return Response.json({ data: request }, { status: 201 });
  };
  assert.equal((await sendHelpDeskRequest(1, null, "test-request-key")).status, "pending");
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/help-desk/41/cancel");
    assert.deepEqual(JSON.parse(options.body), { version: 1 });
    return Response.json({ data: { ...request, status: "cancelled", version: 2 } });
  };
  assert.equal((await closeHelpDeskRequest(request, null, "test-cancel-key")).status, "cancelled");
});

test("administration reports require every permission for the underlying records", () => {
  const visits = ["patients.view", "encounters.view"];
  const care = [...visits, "care.view"];
  const stock = ["stock.view"];
  const medications = [...visits, "prescriptions.view", "medications.view"];
  for (const [page, grants] of Object.entries({
    "setup-services": ["billing.catalog.view"],
    "ante-natal-logs": care, "child-birth-logs": care, "post-natal-logs": care,
    "family-planning-logs": care, "immunization-logs": care,
    "doctor-logs": visits, "report-writing-logs": [...visits, "clinical.view"],
    "ins-registration-logs": ["patients.view", "billing.view", "hmo.view"],
    "admission-logs": [...visits, "admissions.view"], "discharge-logs": [...visits, "admissions.view"],
    "investigations-logs": [...visits, "investigations.view"],
    "requisition-logs": stock, "purchase-logs": stock, inventory: stock,
    "main-store-logs": stock, "request-logs": stock,
    "dispensed-med-logs": medications, "return-logs": medications,
  })) {
    const path = "/administrative/" + page;
    assert.equal(isModuleAllowed(path, ["admin"], grants), true, page);
    for (const missing of grants) {
      assert.equal(isModuleAllowed(path, ["admin"], grants.filter((grant) => grant !== missing)), false, page + " without " + missing);
    }
    assert.equal(isModuleAllowed(path, ["administrative"], [], true), true, page + " demo");
  }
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

test("reminder edits keep staff assignments across pages and require a new active version", async () => {
  session();
  globalThis.fetch = async (url) => {
    const page = Number(new URL(url, "http://localhost").searchParams.get("page"));
    assert.equal(url, "/api/v1/reminders/recipients?per_page=100&page=" + page);
    return Response.json({ current_page: page, last_page: 2, data: [{ id: page, name: "Staff " + page }] });
  };
  const people = await reminderRecipients(new AbortController().signal);
  const input = { title: "Shift", recipient_ids: people.map(({ id }) => id) };
  const reminder = { id: 9, version: 3 };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/reminders/9");
    assert.equal(options.method, "PATCH");
    assert.deepEqual(JSON.parse(options.body), { title: "Shift", recipient_ids: [1, 2], version: 3 });
    return Response.json({ data: { ...input, id: 9, version: 4, is_active: true } });
  };
  await updateReminder(reminder, input, "edit");
  globalThis.fetch = async () => Response.json({ data: { ...reminder, ...input, is_active: true } });
  await assert.rejects(updateReminder(reminder, input, "edit"), (error) => error.code === "invalid_response");
});

test("notification snooze confirms the requested instant and unread state", async () => {
  session();
  const until = "2030-01-01T10:00:00+01:00";
  const message = { id: 7, version: 3, is_read: true };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/notifications/7/snooze");
    assert.deepEqual(JSON.parse(options.body), { version: 3, snooze_until: until });
    return Response.json({ data: { id: 7, version: 4, is_read: false, available_at: "2030-01-01T09:00:00.000000Z" } });
  };
  await snoozeNotification(message, until, "snooze");
  globalThis.fetch = async () => Response.json({ data: { id: 7, version: 4, is_read: false, available_at: until } });
  await assert.rejects(snoozeNotification(message, "2030-01-02T10:00:00+01:00", "later"), (error) => error.code === "invalid_response");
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
