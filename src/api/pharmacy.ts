import { ApiError, apiFetch } from "@/api/client/apClient";
import type { PatientPage } from "@/api/patients";

export interface StockStore { id: number; version: number; name: string; kind: "main" | "dispensary" | "department"; department_id: number | null }
export interface StockDrug { id: number; version: number; name: string }
export interface StockBatch { id: number; drug_id: number; batch_number: string; expires_on: string }
export interface StockSupplier { id: number; version: number; name: string }
export interface SupplierInput { code: string; name: string; contact_name: string | null; phone: string | null; address: string | null; reason: string; current_password: string }
export interface StockBalance { store_id: number; batch_id: number; drug_name: string; batch_number: string; expires_on: string; quantity: string; version: number }
export function stockExpiryStatus(expiresOn: string, hospitalDay: string) {
  const expiry = Date.parse(expiresOn + "T00:00:00Z");
  const today = Date.parse(hospitalDay + "T00:00:00Z");
  if (!Number.isFinite(expiry) || !Number.isFinite(today) || new Date(expiry).toISOString().slice(0, 10) !== expiresOn) return null;
  const days = (expiry - today) / 86_400_000;
  if (days < 0) return "Expired";
  if (days === 0) return "Expires today";
  return days <= 30 ? "Expires within 30 days" : null;
}
export interface StockMovement { id: number; batch_id: number; store_id: number; kind: string; quantity: string; recorded_at: string }
export type StockKind = "receipt" | "opening" | "transfer" | "requisition" | "adjustment_in" | "adjustment_out" | "damage" | "expiry";
export type StockAction = "submit" | "approve" | "reject" | "cancel";
export interface StockLine { batch_id: number; drug_version: number; quantity: string; unit_cost?: string; source_balance_version?: number }
export interface StockDraft {
  kind: StockKind; reason: string; reference: string; items: StockLine[];
  source_store_id?: number; source_store_version?: number; destination_store_id?: number; destination_store_version?: number;
  supplier_id?: number; supplier_version?: number; invoice_number?: string; currency?: string;
}
export interface StockOperation extends StockDraft {
  id: number; version: number; status: "draft" | "submitted" | "posted" | "rejected" | "cancelled";
  prepared_by: number; last_changed_at: string;
}
export interface Authorization {
  id: number; version: number; drug_id: number; remaining_issue_quantity: string;
  snapshot: { drug: { name: string; version: number } }; last_action: string; last_record_id: number;
  order_status?: OrderStatus; order_ended_at?: string | null; order_closed_at?: string | null; order_closed_by?: string | null; order_closed_reason?: string | null;
}
/** One line of an active signed prescription, and the authorization it already has. */
export interface PrescriptionLine {
  id: number; prescription_id: number; prescription_version: number; line_number: number; medication_name: string;
  form: string | null; strength: string | null; dose: string | null; route: string | null; frequency: string | null;
  duration_value: string | null; duration_unit: string | null; quantity: string | null; quantity_unit: string | null; instructions: string | null;
  authorization: { id: number; drug_name: string; maximum_quantity: string; recorded_at: string } | null;
}
export interface CatalogDrug extends StockDrug { code: string; generic_name: string | null; brand_name: string | null; strength: string | null; dosage_form: string | null; base_unit_id: number; is_active: boolean }
export type OrderStatus = "active" | "stopped" | "completed" | "voided" | "replaced";
export interface Dispense { id: number; batch_id: number; store_id: number; quantity: string; recorded_at: string }
export type ReturnDisposition = "usable" | "damaged" | "expired";
export interface MedicationReturn { id: number; dispense_id: number; actor_id: number; quantity: string; disposition: ReturnDisposition; recorded_at: string; decision: "approved" | "rejected" | null }
export interface MedicationAdministration { id: number; dispense_id: number; actor_id: number; quantity: string; observed_at: string; reason: string; corrects_id: number | null; superseded: boolean; late_entry?: boolean }
export type ReturnAction = "return-request" | "return-approve" | "return-reject";
type ReturnSignature = { version: number; encounter_version: number; dispense_id: number; reason: string; current_password: string };
export type ReturnInput = ReturnSignature & (
  { quantity: string; disposition: ReturnDisposition; usable_confirmed: boolean } | { return_id: number }
);
export type DispenseInput = Omit<ReturnSignature, "dispense_id"> & {
  quantity: string; batch_id: number; store_id: number; store_version: number; drug_version: number; balance_version: number; allergies_seen?: string;
};
export type AdministrationInput = ReturnSignature & { quantity: string; observed_at: string; administration_id?: number; late_entry?: true; allergies_seen?: string };

export interface AuthorizeInput {
  prescription_item_id: number; prescription_version: number; encounter_version: number; assignment_id: number; assignment_version: number;
  drug_id: number; drug_version: number; maximum_quantity: string; reason: string; current_password: string; allergies_seen?: string;
}

/** Doctors sign which catalog medicine, and how much of it, the pharmacy may issue for a prescription line. */
export const canAuthorizeMedication = (user: { roles?: string[]; permissions?: string[] } | null | undefined) => !!user?.roles?.includes("doctor")
  && ["patients.view", "encounters.view", "prescriptions.view", "medications.view", "medications.authorize", "stock.catalog.view"].every((code) => user.permissions?.includes(code));

const invalidReceipt = () => new ApiError("The server did not confirm this save. Retry the same submission.", 200, "invalid_response");

export async function pharmacyRows<T>(path: string, signal: AbortSignal): Promise<T[]> {
  const rows: T[] = [];
  for (let page = 1; ; page++) {
    const result = await apiFetch<PatientPage<T> & { current_page?: number; last_page?: number }>(
      path + (path.includes("?") ? "&" : "?") + "per_page=100&page=" + page, { signal },
    );
    const current = result?.meta?.current_page ?? result?.current_page;
    const last = result?.meta?.last_page ?? result?.last_page;
    if (current !== page || !Number.isSafeInteger(last) || !last || !Array.isArray(result.data)) {
      throw new ApiError("Unable to confirm the saved records.", 200, "invalid_response");
    }
    rows.push(...result.data);
    if (page >= last) return rows;
  }
}

export async function saveStockDraft(draft: StockDraft, key: string, previous?: StockOperation) {
  const response = await apiFetch<{ data: StockOperation }>("/stock/operations" + (previous ? "/" + previous.id : ""), {
    method: previous ? "PATCH" : "POST", data: previous ? { ...draft, version: previous.version } : draft,
    headers: { "Idempotency-Key": key },
  });
  const row = response?.data;
  if (!row || !Number.isSafeInteger(row.id) || row.id < 1 || row.status !== "draft" || row.kind !== draft.kind
    || row.reference !== draft.reference.trim() || row.version !== (previous ? previous.version + 1 : 1)
    || (previous && row.id !== previous.id)) throw invalidReceipt();
  return row;
}

export async function createStockSupplier(input: SupplierInput, key: string) {
  const { data } = await apiFetch<{ data: StockSupplier & { catalog: string; code: string } }>("/stock/catalog/suppliers", {
    method: "POST", data: input, headers: { "Idempotency-Key": key },
  });
  if (!data || !Number.isSafeInteger(data.id) || data.id < 1 || data.catalog !== "suppliers" || data.version !== 1
    || data.code.toUpperCase() !== input.code.toUpperCase()) throw invalidReceipt();
  return data;
}

export async function decideStock(row: StockOperation, action: StockAction, reason: string, password: string, key: string) {
  const response = await apiFetch<{ data: StockOperation }>("/stock/operations/" + row.id + "/" + action, {
    method: "POST", data: { version: row.version, reason, ...(action === "submit" ? {} : { current_password: password }) },
    headers: { "Idempotency-Key": key },
  });
  const expected = { submit: "submitted", approve: "posted", reject: "rejected", cancel: "cancelled" }[action];
  if (response?.data?.id !== row.id || response.data.kind !== row.kind || response.data.status !== expected
    || response.data.version !== row.version + (action === "approve" ? 2 : 1)) throw invalidReceipt();
  return response.data;
}

export async function recordMedicationReturn(id: number, action: ReturnAction, input: ReturnInput, key: string) {
  return medicationCommand(id, action, input, key);
}

export async function prescriptionLines(encounter: number, signal: AbortSignal) {
  const { data } = await apiFetch<{ data: PrescriptionLine[] }>("/medications/lines?encounter_id=" + encounter, { signal });
  if (!Array.isArray(data)) throw new ApiError("Unable to confirm the saved records.", 200, "invalid_response");
  return data;
}

export async function authorizeMedication(input: AuthorizeInput, key: string) {
  const { data } = await apiFetch<{ data: Authorization & { prescription_item_id: number } }>("/medications/authorizations", {
    method: "POST", data: input, headers: { "Idempotency-Key": key },
  });
  if (!data || !Number.isSafeInteger(data.id) || data.id < 1 || data.version !== 1 || data.last_action !== "authorize"
    || data.prescription_item_id !== input.prescription_item_id || data.drug_id !== input.drug_id) throw invalidReceipt();
  return data;
}

export async function dispenseMedication(id: number, input: DispenseInput, key: string) {
  return medicationCommand(id, "dispense", input, key);
}

export async function signAdministration(id: number, input: AdministrationInput, key: string) {
  return medicationCommand(id, input.administration_id === undefined ? "administer" : "correct", input, key);
}

async function medicationCommand(id: number, action: ReturnAction | "dispense" | "administer" | "correct", input: ReturnInput | DispenseInput | AdministrationInput, key: string) {
  const result = await apiFetch<{ data: Authorization }>("/medications/" + id + "/" + action, {
    method: "POST", data: input, headers: { "Idempotency-Key": key },
  });
  const record = result?.data;
  if (record?.id !== id || record.version !== input.version + 1 || record.last_action !== action
    || !Number.isSafeInteger(record.last_record_id) || record.last_record_id < 1) throw invalidReceipt();
  return record;
}

export const stockQuantityPattern = "[0-9]+([.][0-9]{1,6})?";
