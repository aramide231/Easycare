import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./source-loader.mjs";

const storage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = { localStorage: storage, sessionStorage: storage };
const originalFetch = globalThis.fetch;
const { useAuthStore } = loadSource("src/store/useAuthStore.ts");
const { setCsrfToken } = loadSource("src/api/client/apClient.ts");
const { pharmacyRows, saveStockDraft, decideStock, authorizeMedication, canAuthorizeMedication, prescriptionLines, recordMedicationReturn, dispenseMedication, signAdministration, stockExpiryStatus } = loadSource("src/api/pharmacy.ts");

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

test("a late dose is sent to the administer command and marked as a late entry", async () => {
  session();
  const input = { dispense_id: 10, version: 4, encounter_version: 2, quantity: "1", observed_at: "2026-12-08T10:00:00+01:00", reason: "Given before the stop", current_password: "test-password", late_entry: true };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/medications/3/administer");
    assert.equal(JSON.parse(options.body).late_entry, true);
    return Response.json({ data: { id: 3, version: 5, last_action: "administer", last_record_id: 21 } });
  };
  assert.equal((await signAdministration(3, input, "late-entry-test-key")).last_record_id, 21);
});

test("nurse and pharmacy screens state that a prescription is stopped, by whom and why", () => {
  const { default: OrderNotice } = loadSource("src/modules/pharmacy/pages/components/OrderNotice.tsx");
  const show = (order) => renderToStaticMarkup(createElement(OrderNotice, { order }));
  const stopped = show({ order_status: "stopped", order_ended_at: "2026-12-08T09:00:00Z", order_closed_at: "2026-12-08T09:00:00Z", order_closed_by: "Synthetic Doctor", order_closed_reason: "Synthetic allergy concern" });
  for (const text of ['role="alert"', "STOPPED: do not dispense or give this medication", "Synthetic Doctor", "Synthetic allergy concern"]) assert.ok(stopped.includes(text), text);
  for (const [status, word] of [["completed", "COMPLETED"], ["voided", "RETRACTED"], ["replaced", "CORRECTED"]]) assert.ok(show({ order_status: status }).includes(word));
  assert.equal(show({ order_status: "active" }), "");
});

test("the late entry form limits the time to before the stop and explains the mark", () => {
  const { default: AdministrationForm } = loadSource("src/modules/pharmacy/pages/components/AdministrationForm.tsx");
  const show = (lateBefore, ending) => renderToStaticMarkup(createElement(AdministrationForm, { visit: { version: 1 }, authorization: { id: 3, version: 4 }, dispenses: [{ id: 10, quantity: "4" }], lateBefore, ending, onSaved() {} }));
  const late = show("2026-12-08T09:00:30Z");
  for (const text of ["Late entry", 'max="2026-12-08T10:00"', "Reason for the late entry", "Sign late entry"]) assert.ok(late.includes(text), text);
  assert.match(late, /before the prescription was stopped/);
  assert.match(show("2026-12-08T09:00:30Z", "corrected"), /before the prescription was corrected/);
  assert.doesNotMatch(show(undefined), /late entry/i);
});

test("only a doctor with every needed permission can authorize a medicine", () => {
  const permissions = ["patients.view", "encounters.view", "prescriptions.view", "medications.view", "medications.authorize", "stock.catalog.view"];
  assert.equal(canAuthorizeMedication({ roles: ["doctor"], permissions }), true);
  assert.equal(canAuthorizeMedication({ roles: ["nurse"], permissions }), false);
  assert.equal(canAuthorizeMedication(null), false);
  for (const missing of permissions) assert.equal(canAuthorizeMedication({ roles: ["doctor"], permissions: permissions.filter((code) => code !== missing) }), false, missing);
});

test("a medicine authorization is confirmed only for the chosen prescription line and medicine", async () => {
  session();
  const input = { encounter_version: 1, prescription_item_id: 5, prescription_version: 2, assignment_id: 3, assignment_version: 1,
    drug_id: 8, drug_version: 1, maximum_quantity: "6", reason: "Matches the prescription", current_password: "synthetic" };
  const saved = { id: 11, version: 1, last_action: "authorize", prescription_item_id: 5, drug_id: 8 };
  globalThis.fetch = async (url, options) => {
    if (options.method !== "POST") { assert.equal(url, "/api/v1/medications/lines?encounter_id=4"); return Response.json({ data: [{ id: 5, authorization: null }] }); }
    assert.equal(url, "/api/v1/medications/authorizations");
    assert.equal(new Headers(options.headers).get("Idempotency-Key"), "test-authorize-key");
    assert.deepEqual(JSON.parse(options.body), input);
    return Response.json({ data: saved });
  };
  assert.equal((await prescriptionLines(4, new AbortController().signal))[0].id, 5);
  assert.equal((await authorizeMedication(input, "test-authorize-key")).id, 11);
  for (const wrong of [{ drug_id: 9 }, { prescription_item_id: 6 }, { last_action: "dispense" }]) {
    globalThis.fetch = async () => Response.json({ data: { ...saved, ...wrong } });
    await assert.rejects(authorizeMedication(input, "test-authorize-key"));
  }
});
