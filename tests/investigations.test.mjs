import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { loadSource } from "./source-loader.mjs";

globalThis.window = { localStorage: { removeItem() {} }, sessionStorage: { removeItem() {} } };
const originalFetch = globalThis.fetch;
const { setCsrfToken } = loadSource("src/api/client/apClient.ts");
const { useAuthStore } = loadSource("src/store/useAuthStore.ts");
const api = loadSource("src/api/investigations.ts");
const { departmentFilter, diagnosticItemPath, diagnosticsModule, handledDepartment } = loadSource("src/pages/diagnostics/saved/diagnosticWorkspace.ts");

const visit = { id: 10, version: 2, patient_id: 11, patient: { version: 4 },
  current_assignment: { id: 12, version: 3, doctor_id: 1 } };
const item = { id: 14, order_id: 13, encounter_id: 10, test_id: 15, schema_id: 16, version: 1, status: "requested", priority: "urgent" };
const order = { id: 13, encounter_id: 10, patient_id: 11, ordered_by: 1, assignment_id: 12, version: 1, status: "requested", items: [item] };
const definition = { title: "Approved form", fields: { count: { type: "integer" }, confirmed: { type: "boolean" } }, field_order: ["count", "confirmed"] };
const result = { id: 20, item_id: 14, test_id: 15, schema_id: 16, order_id: 13, encounter_id: 10, patient_id: 11,
  version: 1, status: "draft", author_id: 2, verified_by: null, previous_result_id: null, definition, fields: { count: "0", confirmed: false }, attachments: [] };

function session() {
  useAuthStore.getState().setUser({ id: 1, is_active: true, roles: [], permissions: [] }, Date.now() + 60000);
  setCsrfToken("test-csrf");
}
afterEach(() => { useAuthStore.getState().clearAuth(); globalThis.fetch = originalFetch; });

test("both diagnostic workspaces preserve saved order and result IDs in item links", () => {
  for (const module of ["diagnostics", "diagnostics-and-radiologist"]) {
    assert.equal(diagnosticsModule(`/${module}/visitation-logs`), module);
    assert.equal(diagnosticItemPath(module, 13, 14, 20), `/${module}/investigation-profile/14?order=13&result=20`);
  }
  assert.equal(diagnosticItemPath(null, 13, 14, 20), "/investigations/orders/13/items/14?result=20");
  assert.equal(departmentFilter("unsupported"), "");
});

test("catalog and work queue send their selected department to the server", async () => {
  session();
  globalThis.fetch = async (input) => {
    const url = new URL(input, "http://localhost");
    assert.equal(url.searchParams.get("department"), "radiology");
    assert.equal(url.searchParams.get("page"), "2");
    if (url.pathname.endsWith("/catalog")) assert.equal(url.searchParams.get("q"), "Synthetic test");
    else assert.equal(url.pathname, "/api/v1/investigations/queue");
    return Response.json({ data: [], meta: { current_page: 2, total: 0, last_page: 2 } });
  };
  const signal = new AbortController().signal;
  await api.investigationCatalog(2, signal, false, "Synthetic test", "radiology");
  await api.investigationQueue({ page: 2, department: "radiology" }, signal);
});

test("requests pin the test version and schema under the current assigned visit", async () => {
  session();
  const items = [{ test_id: 15, test_version: 3, schema_id: 16, priority: "urgent" }];
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/encounters/10/investigations");
    assert.deepEqual(JSON.parse(options.body), { patient_version: 4, encounter_version: 2, assignment_id: 12,
      assignment_version: 3, reason: "Confirm request", clinical_context: null, items });
    assert.equal(options.headers.get("Idempotency-Key"), "request-test-key");
    return Response.json({ data: order });
  };
  assert.equal((await api.requestInvestigation(visit, 1, items, "Confirm request", null, "request-test-key")).id, order.id);
  await assert.rejects(api.requestInvestigation(visit, 2, items, "Confirm request", null, "request-test-key"), { status: 403 });
});

test("collection sends the specimen and confirms the correct item transition", async () => {
  session();
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/investigations/orders/13/items/14/collect");
    assert.deepEqual(JSON.parse(options.body), { encounter_version: 2, order_version: 1, version: 1,
      reason: "Specimen collected", specimen_ref: "TEST-SPECIMEN" });
    return Response.json({ data: { ...order, version: 2, items: [{ ...item, version: 2, status: "collected", specimen_ref: "TEST-SPECIMEN" }] } });
  };
  assert.equal((await api.changeInvestigationItem(visit, order, item, "collect", "Specimen collected", "TEST-SPECIMEN", "collect-test-key")).version, 2);
});

test("result drafts retain zero and false from the pinned form", async () => {
  session();
  const fields = { count: "0", confirmed: false };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/investigations/items/14/results/20");
    assert.equal(options.method, "PATCH");
    assert.deepEqual(JSON.parse(options.body), { encounter_version: 2, item_version: 1, version: 1,
      reason: "Record results", fields, comment: null, attachment_ids: [] });
    return Response.json({ data: { ...result, version: 2 } });
  };
  const updated = await api.saveInvestigationResult(visit, order, item, result, "update", 2, { reason: "Record results", fields, comment: null, attachment_ids: [] }, "result-update-key");
  assert.equal(updated.fields.confirmed, false);
  assert.equal(updated.fields.count, "0");
});

test("release includes the order version and rejects an unrelated result receipt", async () => {
  session();
  const original = { ...result, version: 3, status: "verified", verified_by: 1 };
  const input = { reason: "Release checked results", current_password: "test-password" };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/investigations/items/14/results/20/release");
    assert.deepEqual(JSON.parse(options.body), { ...input, encounter_version: 2, item_version: 1, version: 3, order_version: 1 });
    return Response.json({ data: { ...original, version: 4, status: "released" } });
  };
  assert.equal((await api.saveInvestigationResult(visit, order, item, original, "release", 1, input, "release-test-key")).status, "released");
  globalThis.fetch = async () => Response.json({ data: { ...original, version: 4, status: "released", schema_id: 17 } });
  await assert.rejects(api.saveInvestigationResult(visit, order, item, original, "release", 1, input, "release-test-key"), { code: "invalid_response" });
});

test("staff work only on the tests of their own department", () => {
  assert.equal(handledDepartment("laboratory"), "laboratory");
  assert.equal(handledDepartment("radiology"), "radiology");
  assert.equal(handledDepartment("medical-imaging"), "radiology");
  for (const other of ["pharmacy", "", null, undefined]) assert.equal(handledDepartment(other), null);
});
