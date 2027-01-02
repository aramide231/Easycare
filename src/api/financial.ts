import { ApiError, apiFetch } from "@/api/client/apClient";
import { patientId } from "@/api/patients";

/** The basic patient view: all that finance and HMO staff see of a patient. */
export interface BillingPatient { id: number; mrn: string; first_name: string; middle_name: string | null; last_name: string; payer: string }
export interface BillingVisit { id: number; version: number; patient_id: number; status: string; opened_at: string; closed_at: string | null }
export type LedgerRecord = { id: number; [key: string]: unknown };
export type BillingRecords = "invoices" | "receipts" | "allocations" | "changes" | "accommodation";
export type HmoRecords = "coverages" | "preauthorizations" | "claims" | "submissions" | "decisions" | "allocations";
export type BillingSource = "performed" | "investigation" | "dispense" | "accommodation";
export interface FinancialPage<T = LedgerRecord> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}
export interface BillingAccount {
  id: number | null;
  patient_id: number;
  version: number;
  currency: "NGN";
  totals: Record<string, string>;
  last_action?: string;
  last_record_id?: number;
}
export interface InsuranceIntake {
  patient_id: number;
  provider_id: number;
  plan_id: number;
  member_number: string;
  coverage_id: number | null;
  captured_at: string;
}
export type ReportAmounts = Record<string, string>;
export interface CurrentBalances { account_count?: number; invoice_count?: number; receipt_count?: number; claim_count?: number; amounts: ReportAmounts }
export interface ActivityAmounts { amounts: ReportAmounts; records: number }
export interface BillingReport {
  currency: "NGN";
  current: CurrentBalances;
  period: Record<"invoices_posted" | "physical_payments_received" | "physical_refunds_paid" | "credits_approved", ActivityAmounts>;
}
export interface HmoReport {
  currency: "NGN";
  current: CurrentBalances;
  period: { submission_attempts: number; distinct_claims_submitted: number; settlement_allocations_posted: ActivityAmounts };
}
export interface AccountReportRow { account_id: number; patient_id: number; current: CurrentBalances }

const invalid = () => new ApiError("The server did not confirm this financial record. Reload the account before making another change.", 200, "invalid_response");
function id(value: number) {
  if (!patientId(value)) throw new ApiError("Choose a saved record.", 422, "invalid_record_id");
  return value;
}
const billing = (patient: number) => "/billing/patients/" + id(patient);
const hmo = (patient: number) => "/hmo/patients/" + id(patient);

const pageQuery = (page: number) => "?page=" + page + "&per_page=20";
function checkedPage<T>(value: FinancialPage<T>) {
  if (!Array.isArray(value?.data) || !patientId(value.current_page) || !patientId(value.last_page) ||
      !Number.isSafeInteger(value.total) || value.total < 0) throw invalid();
  return value;
}
const rows = async <T = LedgerRecord,>(path: string, page: number, signal: AbortSignal) =>
  checkedPage(await apiFetch<FinancialPage<T>>(path + pageQuery(page), { signal }));
export async function billingAccount(patient: number, signal: AbortSignal) {
  const { data } = await apiFetch<{ data: BillingAccount }>(billing(patient), { signal });
  if (!data || data.patient_id !== patient || data.currency !== "NGN" || !Number.isSafeInteger(data.version) ||
      (data.id === null ? data.version !== 0 : !patientId(data.id) || data.version < 1)) throw invalid();
  return data;
}
export const findBillingPatients = async (q: string, page: number, signal: AbortSignal) =>
  checkedPage(await apiFetch<FinancialPage<BillingPatient>>("/billing/patients?" + new URLSearchParams({ q, page: String(page), per_page: "20" }), { signal }));
export async function billingPatient(patient: number, signal: AbortSignal) {
  const { data } = await apiFetch<{ data: BillingPatient }>(billing(patient) + "/basics", { signal });
  if (data?.id !== patient) throw invalid();
  return data;
}
export const billingVisits = (patient: number, page: number, signal: AbortSignal) => rows<BillingVisit>(billing(patient) + "/visits", page, signal);
export const billingRecords = (patient: number, kind: BillingRecords, page: number, signal: AbortSignal) => rows(billing(patient) + "/" + kind, page, signal);
export const hmoRecords = (patient: number, kind: HmoRecords | "revocations", page: number, signal: AbortSignal) => rows(hmo(patient) + "/" + kind, page, signal);
export const financialCatalog = (kind: "services" | "providers" | "plans" | "imports" | "remittances", page: number, signal: AbortSignal) =>
  rows(kind === "services" ? "/billing/catalog/services" : "/hmo/" + kind, page, signal);
export const servicePrices = (service: number, page: number, signal: AbortSignal) => rows("/billing/catalog/services/" + id(service) + "/prices", page, signal);
type CatalogSignature = { reason: string; current_password: string };
export type ServiceInput = CatalogSignature & { code: string; name: string; category: string };
export type ServicePriceInput = CatalogSignature & {
  expected_version: number; unit_price: string; is_active: boolean; approval_reference: string; effective_at?: string;
};

export async function createBillingService(input: ServiceInput, key: string) {
  const { data } = await apiFetch<{ data: LedgerRecord }>("/billing/catalog/services", {
    method: "POST", data: input, headers: { "Idempotency-Key": key },
  });
  if (!patientId(data?.id) || data.code !== input.code || data.name !== input.name ||
      data.category !== input.category || data.version !== 1 || data.is_active !== true) throw invalid();
  return data;
}

export async function publishServicePrice(service: number, input: ServicePriceInput, key: string) {
  const { data } = await apiFetch<{ data: LedgerRecord }>("/billing/catalog/services/" + id(service) + "/prices", {
    method: "POST", data: input, headers: { "Idempotency-Key": key },
  });
  const [whole, fraction = ""] = input.unit_price.split(".");
  const micros = Number(whole) * 1_000_000 + Number(fraction.padEnd(6, "0"));
  if (!patientId(data?.id) || data.service_id !== service || data.version !== input.expected_version + 1 ||
      data.currency !== "NGN" || data.is_active !== input.is_active || data.amount_micros !== micros) throw invalid();
  return data;
}

export const tariffRows = (bundle: number, page: number, signal: AbortSignal) => rows("/hmo/imports/" + id(bundle) + "/rows", page, signal);
/** A billable item with the one approved price that applied when it was done. */
export type InvoiceSource = LedgerRecord & { price_id: number | null; amount: string | null; price_problem: string | null };
export async function invoiceSources(patient: number, visit: number, source: BillingSource, page: number, signal: AbortSignal, coverage?: number): Promise<FinancialPage<InvoiceSource>> {
  if (source === "accommodation") {
    const result = await billingRecords(patient, "accommodation", page, signal);
    return { ...result, data: result.data.filter((record) => record.encounter_id === visit && record.status === "ready").map((record) => ({ ...record, price_id: record.id,
      amount: typeof record.amount === "string" ? record.amount : null, price_problem: null })) };
  }
  const query = new URLSearchParams({ encounter_id: String(id(visit)), page: String(page), per_page: "20" });
  if (coverage !== undefined) query.set("coverage_id", String(id(coverage)));
  return checkedPage(await apiFetch<FinancialPage<InvoiceSource>>(billing(patient) + "/sources/" + source + "?" + query, { signal }));
}
export async function insuranceIntake(patient: number, signal: AbortSignal) {
  const { data } = await apiFetch<{ data: InsuranceIntake | null }>(hmo(patient) + "/registration-insurance", { signal });
  if (data !== null && (!data || data.patient_id !== patient || !patientId(data.plan_id) ||
      !patientId(data.provider_id) || typeof data.member_number !== "string")) throw invalid();
  return data;
}
export async function financialRecord(patient: number, kind: "invoice" | "claim", record: number, signal: AbortSignal) {
  const path = kind === "invoice" ? billing(patient) + "/invoices/" : hmo(patient) + "/claims/";
  const { data } = await apiFetch<{ data: LedgerRecord }>(path + id(record), { signal });
  if (data?.id !== record) throw invalid();
  return data;
}
export const financialReport = <T,>(kind: "billing" | "hmo" | "accounts", filters: URLSearchParams, signal: AbortSignal) =>
  apiFetch<{ data: T }>("/reports/" + kind + "?" + filters, { signal });
export async function financialAccounts(page: number, signal: AbortSignal) {
  const { data } = await financialReport<FinancialPage<AccountReportRow>>("accounts", new URLSearchParams({ page: String(page), per_page: "20" }), signal);
  return checkedPage(data);
}

export async function allFinancialRows(load: (page: number) => Promise<FinancialPage>) {
  const records: LedgerRecord[] = [];
  for (let page = 1; ; page++) {
    const result = await load(page);
    if (result.current_page !== page) throw invalid();
    records.push(...result.data);
    if (page >= result.last_page) return records;
  }
}

const commandPaths = {
  performed: "performed-services", "hmo.coverage-revoke": "coverages",
  receipt: "receipts", allocate: "allocations", invoice: "invoices", "hmo.invoice": "invoices",
  "hmo.coverage-create": "coverages", "hmo.claim-submit": "claims", "hmo.claim-resubmit": "claims",
  "credit-request": "credits", "refund-request": "refunds", approve: "changes", reject: "changes",
  "hmo.preauth-create": "preauthorizations", "hmo.preauth-revoke": "preauthorizations",
  "hmo.decision-record": "decisions", "hmo.decision-review": "decisions",
  "hmo.allocation-record": "allocations", "hmo.allocation-review": "allocations",
} as const;
export type FinancialAction = keyof typeof commandPaths;
export async function postFinancialCommand(account: BillingAccount, action: FinancialAction, input: object, key: string, record?: number) {
  const prefix = action.startsWith("hmo.") ? hmo(account.patient_id) : billing(account.patient_id);
  const recordAction = {
    "hmo.claim-resubmit": "resubmit", "hmo.coverage-revoke": "revoke", "hmo.preauth-revoke": "revoke",
    "hmo.decision-review": "review", "hmo.allocation-review": "review", approve: "approve", reject: "reject",
  } as Partial<Record<FinancialAction, string>>;
  const suffix = recordAction[action] ? "/" + id(record ?? 0) + "/" + recordAction[action] : "";
  const { data } = await apiFetch<{ data: BillingAccount }>(prefix + "/" + commandPaths[action] + suffix, {
    method: "POST", data: { ...input, account_version: account.version }, headers: { "Idempotency-Key": key },
  });
  if (!data || data.patient_id !== account.patient_id || !patientId(data.id) || account.id !== null && data.id !== account.id ||
      data.version !== account.version + 1 || data.last_action !== action || !patientId(data.last_record_id)) throw invalid();
  return data;
}

export async function postHmoCatalogCommand(kind: "providers" | "plans" | "imports" | "remittances", body: object, key: string, record?: LedgerRecord) {
  const resource = { providers: "provider", plans: "plan", imports: "tariff", remittances: "remittance" }[kind];
  const suffix = kind === "providers" || kind === "plans" ? "/revisions" : "/review";
  const path = "/hmo/" + kind + (record ? "/" + id(record.id) + suffix : "");
  const { data } = await apiFetch<{ data: LedgerRecord }>(path, { method: "POST", data: body, headers: { "Idempotency-Key": key } });
  if (!patientId(data?.id) || data.resource_kind !== resource ||
    (record ? data.id !== record.id || data.version !== Number(record.version) + 1 : data.version !== 1)) throw invalid();
  return data;
}
