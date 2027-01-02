import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { loadSource } from "./source-loader.mjs";

globalThis.window = { localStorage: { removeItem() {} }, sessionStorage: { removeItem() {} } };
const originalFetch = globalThis.fetch;
const { useAuthStore } = loadSource("src/store/useAuthStore.ts");
const { setCsrfToken } = loadSource("src/api/client/apClient.ts");
const { billingAccount, billingPatient, billingVisits, findBillingPatients, createBillingService, financialAccounts, invoiceSources, postFinancialCommand, postHmoCatalogCommand, publishServicePrice } = loadSource("src/api/financial.ts");
const { canConfirmServices, confirmService, visitServices } = loadSource("src/api/visitServices.ts");
const { canBillPatients, canBillVisits, isModuleAllowed } = loadSource("src/lib/authRoutes.ts");
const account = { id: 13, patient_id: 7, currency: "NGN", version: 4, totals: {} };
const page = (data) => ({ data, current_page: 1, last_page: 1, total: data.length });
const signal = new AbortController().signal;

function session() {
  useAuthStore.getState().setUser({ id: 1, is_active: true, roles: [], permissions: [] }, Date.now() + 60000);
  setCsrfToken("synthetic-csrf");
}
afterEach(() => { useAuthStore.getState().clearAuth(); globalThis.fetch = originalFetch; });

test("performed services and coverage revocations use the current patient account", async () => {
  session();
  for (const [action, path, record] of [
    ["performed", "billing/patients/7/performed-services"],
    ["hmo.coverage-revoke", "hmo/patients/7/coverages/42/revoke", 42],
  ]) {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "/api/v1/" + path);
      assert.equal(options.method, "POST");
      assert.equal(JSON.parse(options.body).account_version, 4);
      return Response.json({ data: { ...account, version: 5, last_action: action, last_record_id: 52 } });
    };
    await postFinancialCommand(account, action, {}, "key", record);
  }
});

test("HMO provider and plan edits publish revisions without changing identity", async () => {
  session();
  for (const kind of ["providers", "plans"]) {
    for (const record of [undefined, { id: 9, version: 1 }]) {
      globalThis.fetch = async (url, options) => {
        assert.equal(url, "/api/v1/hmo/" + kind + (record ? "/9/revisions" : ""));
        assert.equal(options.method, "POST");
        return Response.json({ data: { id: 9, version: record ? 2 : 1, resource_kind: kind.slice(0, -1) } });
      };
      await postHmoCatalogCommand(kind, {}, "key", record);
    }
  }
});

test("finance access follows billing permissions and preserves the demo role boundary", () => {
  assert.equal(isModuleAllowed("/finance", [], ["billing.view"]), false);
  assert.equal(isModuleAllowed("/finance", [], ["patients.view", "billing.view"]), true);
  assert.equal(isModuleAllowed("/finance", [], ["patients.view", "billing.view"], true), false);
  assert.equal(isModuleAllowed("/hmo", [], ["hmo.catalog.view"]), true);
  // The basic billing view opens the finance area without access to the patient record.
  assert.equal(isModuleAllowed("/finance", [], ["billing.patients.view", "billing.view"]), true);
  assert.equal(isModuleAllowed("/finance", [], ["billing.patients.view"]), false);
  assert.equal(isModuleAllowed("/administrative/ins-registration-logs", ["admin"], ["billing.patients.view", "billing.view", "hmo.view"]), true);
  assert.equal(canBillPatients(["patients.view"]), false);
  assert.equal(canBillVisits(["billing.view"]), false);
  assert.equal(canBillVisits(["billing.patients.view"]), true);
});

test("finance staff search, open and bill patients through the basic billing view only", async () => {
  session();
  const patient = { id: 7, mrn: "EC-7", first_name: "Ada", middle_name: null, last_name: "Obi", payer: "Self-pay" };
  const visit = { id: 9, version: 2, patient_id: 7, status: "open", opened_at: "2026-12-01T08:00:00Z", closed_at: null };
  const paths = [];
  globalThis.fetch = async (request) => {
    const url = new URL(request, "http://localhost");
    paths.push(url.pathname);
    if (url.pathname.endsWith("/basics")) return Response.json({ data: patient });
    if (url.pathname.endsWith("/visits")) return Response.json(page([visit]));
    assert.equal(url.searchParams.get("q"), "Ada & Obi");
    return Response.json(page([patient]));
  };
  assert.deepEqual((await findBillingPatients("Ada & Obi", 1, signal)).data, [patient]);
  assert.deepEqual(await billingPatient(7, signal), patient);
  assert.deepEqual((await billingVisits(7, 1, signal)).data, [visit]);
  assert.deepEqual(paths, ["/api/v1/billing/patients", "/api/v1/billing/patients/7/basics", "/api/v1/billing/patients/7/visits"]);
  await assert.rejects(billingPatient(8, signal));
});

test("service setup submits signed, idempotent commands and verifies saved prices", async () => {
  session();
  const signature = { reason: "Approved service setup", current_password: "test-password" };
  const service = { ...signature, code: "new-service", name: "New service", category: "procedure" };
  const price = { ...signature, expected_version: 2, unit_price: "410.123456", is_active: true, approval_reference: "approval-1" };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/billing/catalog/services");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.get("Idempotency-Key"), "service-key");
    assert.deepEqual(JSON.parse(options.body), service);
    return Response.json({ data: { id: 12, code: service.code, name: service.name, category: service.category, version: 1, is_active: true } }, { status: 201 });
  };
  assert.equal((await createBillingService(service, "service-key")).id, 12);

  const saved = { id: 31, service_id: 12, version: 3, amount_micros: 410123456, currency: "NGN", is_active: true };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/billing/catalog/services/12/prices");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.get("Idempotency-Key"), "price-key");
    assert.deepEqual(JSON.parse(options.body), price);
    return Response.json({ data: saved }, { status: 201 });
  };
  assert.equal((await publishServicePrice(12, price, "price-key")).version, 3);
  globalThis.fetch = async () => Response.json({ data: { ...saved, amount_micros: 410000000 } }, { status: 201 });
  await assert.rejects(publishServicePrice(12, price, "price-key"), { code: "invalid_response" });
});

test("account reports and patient ledgers preserve backend scope and distinguish an unopened account", async () => {
  session();
  globalThis.fetch = async (url) => {
    if (url === "/api/v1/billing/patients/7") return Response.json({ data: { ...account, id: null, version: 0 } });
    assert.equal(url, "/api/v1/reports/accounts?page=1&per_page=20");
    return Response.json({ data: page([{ account_id: 13, patient_id: 7, current: { amounts: { outstanding: "300.00" } } }]) });
  };
  assert.equal((await billingAccount(7, signal)).version, 0);
  assert.equal((await financialAccounts(1, signal)).data[0].current.amounts.outstanding, "300.00");
  globalThis.fetch = async () => Response.json({ data: { ...account, patient_id: 5 } });
  await assert.rejects(billingAccount(7, signal), { code: "invalid_response" });
});

test("financial writes preserve the account version and require a matching saved confirmation", async () => {
  session();
  for (const [action, prefix, path] of [["receipt", "billing", "receipts"], ["hmo.invoice", "hmo", "invoices"]]) {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, `/api/v1/${prefix}/patients/7/${path}`);
      assert.equal(options.headers.get("Idempotency-Key"), "synthetic-key");
      assert.deepEqual(JSON.parse(options.body), { reason: "Synthetic test", account_version: 4 });
      return Response.json({ data: { ...account, version: 5, last_action: action, last_record_id: 14 } });
    };
    assert.equal((await postFinancialCommand(account, action, { reason: "Synthetic test" }, "synthetic-key")).last_record_id, 14);
  }
  globalThis.fetch = async () => Response.json({ data: { ...account, version: 5, last_action: "allocate", last_record_id: 14 } });
  await assert.rejects(postFinancialCommand(account, "receipt", {}, "synthetic-key"), { code: "invalid_response" });
});

test("credit, refund and insurance actions target the saved patient account and record", async () => {
  session();
  const actions = [
    ["credit-request", "billing/patients/7/credits", undefined],
    ["refund-request", "billing/patients/7/refunds", undefined],
    ["approve", "billing/patients/7/changes/22/approve", 22],
    ["reject", "billing/patients/7/changes/22/reject", 22],
    ["hmo.preauth-create", "hmo/patients/7/preauthorizations", undefined],
    ["hmo.preauth-revoke", "hmo/patients/7/preauthorizations/22/revoke", 22],
    ["hmo.decision-record", "hmo/patients/7/decisions", undefined],
    ["hmo.decision-review", "hmo/patients/7/decisions/22/review", 22],
    ["hmo.allocation-record", "hmo/patients/7/allocations", undefined],
    ["hmo.allocation-review", "hmo/patients/7/allocations/22/review", 22],
  ];
  for (const [action, expectedPath, record] of actions) {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "/api/v1/" + expectedPath);
      assert.equal(options.method, "POST");
      assert.equal(options.headers.get("Idempotency-Key"), "workflow-key");
      assert.equal(JSON.parse(options.body).account_version, 4);
      return Response.json({ data: { ...account, version: 5, last_action: action, last_record_id: 25 } });
    };
    assert.equal((await postFinancialCommand(account, action, {}, "workflow-key", record)).last_record_id, 25);
  }
});

test("catalog reviews require a confirmation for the correct record and new version", async () => {
  session();
  const record = { id: 54, version: 1 };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/hmo/imports/54/review");
    assert.equal(options.headers.get("Idempotency-Key"), "workflow-key");
    return Response.json({ data: { id: 54, version: 2, resource_kind: "tariff" } }, { status: 201 });
  };
  assert.equal((await postHmoCatalogCommand("imports", { version: 1 }, "workflow-key", record)).version, 2);
  await assert.rejects(postHmoCatalogCommand("imports", { version: 2 }, "workflow-key", { ...record, version: 2 }), { code: "invalid_response" });
});

test("invoice sources are scoped to the visit and only ready accommodation is selectable", async () => {
  session();
  globalThis.fetch = async (url) => {
    if (url.includes("/sources/investigation")) {
      assert.equal(url, "/api/v1/billing/patients/7/sources/investigation?encounter_id=9&page=1&per_page=20");
      return Response.json(page([{ id: 4 }]));
    }
    assert.equal(url, "/api/v1/billing/patients/7/accommodation?page=1&per_page=20");
    return Response.json(page([
      { id: 8, encounter_id: 9, status: "ready" },
      { id: 9, encounter_id: 9, status: "requires_review" }, { id: 10, encounter_id: 16, status: "ready" },
    ]));
  };
  assert.deepEqual((await invoiceSources(7, 9, "investigation", 1, signal)).data, [{ id: 4 }]);
  assert.deepEqual((await invoiceSources(7, 9, "accommodation", 1, signal)).data.map(({ id }) => id), [8]);
});

test("clinical staff confirm a service from the visit and only a matching save is accepted", async () => {
  session();
  assert.equal(canConfirmServices(["patients.view", "encounters.view", "billing.sources.record"]), true);
  assert.equal(canConfirmServices(["patients.view", "encounters.view", "billing.view"]), false);
  const saved = { id: 3, version: 1, encounter_id: 9, service_id: 5, name: "Dressing", quantity: "1.000000" };
  const input = { encounter_version: 2, service_id: 5, quantity: "1", occurred_at: "2026-12-01T09:00:00+01:00", current_password: "synthetic" };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/v1/encounters/9/services");
    if (options.method !== "POST") return Response.json({ data: { confirmed: [saved], services: [] } });
    assert.equal(new Headers(options.headers).get("Idempotency-Key"), "test-service-key");
    assert.deepEqual(JSON.parse(options.body), input);
    return Response.json({ data: saved });
  };
  assert.equal((await confirmService(9, input, "test-service-key")).id, 3);
  assert.equal((await visitServices(9, signal)).confirmed.length, 1);
  await assert.rejects(visitServices(8, signal));
  globalThis.fetch = async () => Response.json({ data: { ...saved, service_id: 6 } });
  await assert.rejects(confirmService(9, input, "test-service-key"));
});

test("invoice items are priced for the chosen cover and ward stays keep their own charge", async () => {
  session();
  globalThis.fetch = async (request) => {
    const url = new URL(request, "http://localhost");
    if (url.pathname.endsWith("/accommodation")) return Response.json(page([{ id: 4, encounter_id: 9, status: "ready", amount: "500.00" }]));
    assert.equal(url.searchParams.get("coverage_id"), "12");
    return Response.json(page([{ id: 2, price_id: 77, amount: "150.00", price_problem: null }]));
  };
  assert.equal((await invoiceSources(7, 9, "performed", 1, signal, 12)).data[0].price_id, 77);
  const stay = (await invoiceSources(7, 9, "accommodation", 1, signal)).data[0];
  assert.deepEqual([stay.price_id, stay.amount], [4, "500.00"]);
});
