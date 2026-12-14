import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { loadSource } from "./source-loader.mjs";

const storage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = { localStorage: storage, sessionStorage: storage };
const originalFetch = globalThis.fetch;
const { useAuthStore } = loadSource("src/store/useAuthStore.ts");
const { setCsrfToken } = loadSource("src/api/client/apClient.ts");
const { pharmacyRows, saveStockDraft, decideStock, recordMedicationReturn, dispenseMedication, signAdministration, stockExpiryStatus } = loadSource("src/api/pharmacy.ts");

function session() {
  useAuthStore.getState().setUser({ id: 4, is_active: true, roles: [], permissions: [] }, Date.now() + 60000);
  setCsrfToken("test-csrf");
}
afterEach(() => { useAuthStore.getState().clearAuth(); globalThis.fetch = originalFetch; });

test("stock expiry includes today and the 30-day boundary and rejects invalid batch dates", () => {
  const today = "2026-12-13";
  assert.equal(stockExpiryStatus("2026-12-12", today), "Expired");
  assert.equal(stockExpiryStatus(today, today), "Expires today");
  assert.equal(stockExpiryStatus("2027-01-12", today), "Expires within 30 days");
  assert.equal(stockExpiryStatus("2027-01-13", today), null);
  assert.equal(stockExpiryStatus("2026-02-30", today), null);
});

test("stock lists consume both Laravel pagination forms and preserve store scope", async () => {
  session();
  globalThis.fetch = async (url, options) => {
    const { searchParams } = new URL(url, "http://localhost");
    assert.equal(searchParams.get("store_id"), "4");
    assert.equal(options.cache, "no-store");
    const page = Number(searchParams.get("page"));
    const meta = { current_page: page, last_page: 2 };
    return Response.json(page === 1 ? { data: [1], ...meta } : { data: [2], meta });
  };
  assert.deepEqual(await pharmacyRows("/stock/balances?store_id=4", new AbortController().signal), [1, 2]);
});
test("nursing administration and correction use the original dispense, observed time and saved version", async () => {
  session();
  const input = { dispense_id: 10, version: 4, encounter_version: 2, quantity: "1.25", observed_at: "2026-12-08T10:00:00+01:00", reason: "Observed administration", current_password: "test-password" };
  for (const [action, body] of [["administer", input], ["correct", { ...input, administration_id: 20 }]]) {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "/api/v1/medications/3/" + action);
      assert.deepEqual(JSON.parse(options.body), body);
      return Response.json({ data: { id: 3, version: 5, last_action: action, last_record_id: 21 } });
    };
    assert.equal((await signAdministration(3, body, "administer-test-key")).last_record_id, 21);
  }
});

test("receipt draft keeps exact quantities and supplier and catalog versions through approval", async () => {
  session();
  const draft = { kind: "receipt", destination_store_id: 4, destination_store_version: 2, supplier_id: 5, supplier_version: 3,
    invoice_number: "INV-001", currency: "NGN", reference: "R-001", reason: "Received delivery",
    items: [{ batch_id: 1, drug_version: 2, quantity: "2.125", unit_cost: "14.000005" }] };
  const row = { ...draft, id: 12, status: "draft", version: 1 };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/stock/operations");
    assert.equal(options.headers.get("Idempotency-Key"), "test-stock-draft");
    assert.deepEqual(JSON.parse(options.body), draft);
    return Response.json({ data: row });
  };
  assert.equal((await saveStockDraft(draft, "test-stock-draft")).version, 1);
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/stock/operations/12/submit");
    assert.deepEqual(JSON.parse(options.body), { version: 1, reason: "Checked delivery" });
    return Response.json({ data: { ...row, status: "submitted", version: 2 } });
  };
  const submitted = await decideStock(row, "submit", "Checked delivery", "", "test-stock-submit");
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/stock/operations/12/approve");
    assert.deepEqual(JSON.parse(options.body), { version: 2, reason: "Verified delivery", current_password: "test-password" });
    return Response.json({ data: { ...row, status: "posted", version: 4 } });
  };
  assert.equal((await decideStock(submitted, "approve", "Verified delivery", "test-password", "test-stock-approve")).status, "posted");
});

test("dispensing and returns send their distinct versioned commands and require matching saved responses", async () => {
  session();
  const signature = { version: 4, encounter_version: 2, reason: "Checked condition", current_password: "test-password" };
  for (const [path, input, send] of [
    ["dispense", { ...signature, batch_id: 8, quantity: "1.25", store_id: 21, store_version: 2, drug_version: 3, balance_version: 7 }, (data) => dispenseMedication(3, data, "dispense-key")],
    ["return-request", { ...signature, dispense_id: 10, quantity: "1.25", disposition: "damaged", usable_confirmed: false }, (data) => recordMedicationReturn(3, "return-request", data, "return-request-key")],
    ["return-approve", { ...signature, dispense_id: 10, return_id: 14 }, (data) => recordMedicationReturn(3, "return-approve", data, "return-approve-key")],
    ["return-reject", { ...signature, dispense_id: 10, return_id: 14 }, (data) => recordMedicationReturn(3, "return-reject", data, "return-reject-key")],
  ]) {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "/api/v1/medications/3/" + path);
      assert.deepEqual(JSON.parse(options.body), input);
      assert.ok(options.headers.get("Idempotency-Key"));
      return Response.json({ data: { id: 3, version: 5, last_action: path, last_record_id: 11 } });
    };
    assert.equal((await send(input)).version, 5);
    globalThis.fetch = async () => Response.json({ data: { id: 3, version: 5, last_action: "unrelated", last_record_id: 11 } });
    await assert.rejects(send(input), (error) => error.code === "invalid_response");
  }
});
