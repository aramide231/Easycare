import { ApiError, apiFetch } from "@/api/client/apClient";
import { supportedTemplateFields, sameClinicalValue, type TemplateField } from "@/api/clinical";
import { patientId, type PatientPage } from "@/api/patients";
import type { Visit } from "@/api/visits";

export type Department = "laboratory" | "radiology";
export type WorkStatus = "requested" | "collected" | "processing" | "completed" | "cancelled";
export interface InvestigationTest {
  id: number; version: number; name: string; department: Department; code: string; specimen: string | null; is_active: boolean;
  service: { is_active: boolean }; latest_schema: { id: number; title: string };
}
export interface InvestigationItem {
  id: number; order_id: number; encounter_id: number; test_id: number; schema_id: number; department: Department;
  priority: "routine" | "urgent"; status: WorkStatus; version: number; specimen_ref: string | null;
  test_snapshot: { name: string; specimen: string | null; title: string; schema_version: number };
}
interface PatientIdentity { id: number; mrn: string; first_name: string; last_name: string }
export interface QueueItem extends InvestigationItem { patient_id: number; patient: PatientIdentity; requested_at: string; order_version: number }
export interface InvestigationOrder {
  id: number; patient_id: number; encounter_id: number; version: number; ordered_by: number; assignment_id: number;
  status: WorkStatus; requested_at: string; reason: string; clinical_context: string | null; patient: PatientIdentity; items: InvestigationItem[];
}
export interface ResultField extends TemplateField {
  group?: string; reference_ranges?: { label: string; lower?: number; upper?: number; text?: string; population?: string }[];
}
export interface Definition { title: string; fields: Record<string, ResultField>; field_order: string[] }
export type ResultValue = string | boolean | number | null;
export type ResultStatus = "draft" | "submitted" | "verified" | "released" | "voided";
export type ItemAction = "collect" | "process" | "cancel";
export type ResultAction = "store" | "update" | "submit" | "verify" | "release" | "amend" | "void";
export interface Attachment { file_id: number; original_name: string; scan_status: string }
export interface InvestigationResult {
  id: number; item_id: number; order_id: number; encounter_id: number; patient_id: number; test_id: number; schema_id: number;
  version: number; status: ResultStatus; author_id: number; verified_by: number | null; superseded_by: number | null;
  previous_result_id: number | null; sequence: number; last_changed_at: string;
  fields: Record<string, ResultValue>; comment: string | null; attachments: Attachment[]; definition: Definition;
}
export interface InvestigationRevision { id: number; version: number; operation: string; reason: string | null; actor_id: number; recorded_at: string }
export interface RequestedTest { test_id: number; test_version: number; schema_id: number; priority: InvestigationItem["priority"] }
export interface ResultInput { reason: string; current_password?: string; fields?: Record<string, ResultValue>; comment?: string | null; attachment_ids?: number[] }

const root = "/investigations";
const invalid = () => new ApiError("The server did not confirm the investigation record.", 200, "invalid_response");
function id(value: number) {
  if (!patientId(value)) throw new ApiError("Choose a saved investigation record.", 422);
  return value;
}
const orderPath = (order: number) => root + "/orders/" + id(order);
const resultPath = (item: number, result?: number) => root + "/items/" + id(item) + "/results" + (result === undefined ? "" : "/" + id(result));
const list = <T,>(path: string, filters: Record<string, string | number>, signal: AbortSignal) => {
  const query = new URLSearchParams({ per_page: "20" });
  Object.entries(filters).forEach(([key, value]) => { if (value !== "") query.set(key, String(value)); });
  return apiFetch<PatientPage<T>>(path + "?" + query, { signal });
};
export const investigationCatalog = (page: number, signal: AbortSignal, active = false, q = "", department: Department | "" = "") =>
  list<InvestigationTest>(root + "/catalog", { page, active: active ? 1 : "", q, department }, signal);
export const investigationQueue = (filters: Record<string, string | number>, signal: AbortSignal) => list<QueueItem>(root + "/queue", filters, signal);
export const investigationOrders = (filters: Record<string, string | number>, signal: AbortSignal) => list<InvestigationOrder>(root + "/orders", filters, signal);
export const investigationResults = (filters: Record<string, string | number>, signal: AbortSignal, item?: number) =>
  list<InvestigationResult>(item === undefined ? root + "/results" : resultPath(item), filters, signal);
export const investigationOrderHistory = (order: number, page: number, signal: AbortSignal) => list<InvestigationRevision>(orderPath(order) + "/history", { page }, signal);
export const investigationResultHistory = (item: number, result: number, page: number, signal: AbortSignal) => list<InvestigationRevision>(resultPath(item, result) + "/history", { page }, signal);
export const downloadResultAttachment = (item: number, result: number, file: number) => apiFetch<Blob>(resultPath(item, result) + "/attachments/" + id(file) + "/download", { responseType: "blob" });
export async function investigationOrder(order: number, signal: AbortSignal) {
  const { data } = await apiFetch<{ data: InvestigationOrder }>(orderPath(order), { signal });
  if (data?.id !== order || data.patient?.id !== data.patient_id || !Array.isArray(data.items)) throw invalid();
  return data;
}
export function validDefinition(definition: Definition | undefined): definition is Definition {
  return !!definition && supportedTemplateFields(definition.fields) && Array.isArray(definition.field_order)
    && definition.field_order.length === Object.keys(definition.fields).length
    && new Set(definition.field_order).size === definition.field_order.length
    && definition.field_order.every((name) => Object.prototype.hasOwnProperty.call(definition.fields, name));
}
function matchingResult(result: InvestigationResult, order: InvestigationOrder, item: InvestigationItem) {
  return !!result && !!patientId(result.id) && !!patientId(result.version) && result.item_id === item.id &&
    result.test_id === item.test_id && result.schema_id === item.schema_id && result.order_id === order.id
    && result.encounter_id === order.encounter_id && result.patient_id === order.patient_id && validDefinition(result.definition)
    && !!result.fields && !Array.isArray(result.fields) && Array.isArray(result.attachments);
}
export async function investigationResult(order: InvestigationOrder, item: InvestigationItem, result: number, signal: AbortSignal) {
  const { data } = await apiFetch<{ data: InvestigationResult }>(resultPath(item.id, result), { signal });
  if (!matchingResult(data, order, item) || data.id !== result) throw invalid();
  return data;
}
const write = <T,>(path: string, body: object, key: string, method = "POST") =>
  apiFetch<{ data: T }>(path, { method, data: body, headers: { "Idempotency-Key": key } });

export async function requestInvestigation(visit: Visit, actor: number, items: RequestedTest[], reason: string, clinicalContext: string | null, key: string) {
  const assignment = visit.current_assignment;
  if (!assignment || assignment.doctor_id !== actor) throw new ApiError("Only the assigned doctor can request tests.", 403);
  const { data } = await write<InvestigationOrder>("/encounters/" + id(visit.id) + root, {
    patient_version: visit.patient.version, encounter_version: visit.version, assignment_id: assignment.id,
    assignment_version: assignment.version, reason, clinical_context: clinicalContext, items,
  }, key);
  if (!data || !patientId(data.id) || data.patient_id !== visit.patient_id || data.encounter_id !== visit.id || data.ordered_by !== actor
    || data.assignment_id !== assignment.id || data.version !== 1 || data.status !== "requested" || data.items?.length !== items.length
    || !items.every((entry) => data.items.some((item) => item.test_id === entry.test_id && item.schema_id === entry.schema_id && item.priority === entry.priority))) throw invalid();
  return data;
}

export async function changeInvestigationItem(visit: Visit, order: InvestigationOrder, item: InvestigationItem, action: ItemAction, reason: string, specimen: string, key: string) {
  const { data } = await write<InvestigationOrder>(orderPath(order.id) + "/items/" + id(item.id) + "/" + action, {
    encounter_version: visit.version, order_version: order.version, version: item.version, reason,
    ...(action === "collect" && { specimen_ref: specimen }),
  }, key);
  const saved = data?.items?.find(({ id: itemId }) => itemId === item.id);
  if (data?.id !== order.id || data.encounter_id !== visit.id || data.patient_id !== visit.patient_id || data.version !== order.version + 1
    || saved?.version !== item.version + 1 || saved.schema_id !== item.schema_id
    || saved.status !== ({ collect: "collected", process: "processing", cancel: "cancelled" } as const)[action]
    || (action === "collect" && saved.specimen_ref !== specimen.trim())) throw invalid();
  return data;
}

export async function saveInvestigationResult(visit: Visit, order: InvestigationOrder, item: InvestigationItem, original: InvestigationResult | undefined, action: ResultAction, actor: number, input: ResultInput, key: string) {
  if (action !== "store" && !original) throw new ApiError("Choose a saved result.", 422);
  const { data } = await write<InvestigationResult>(resultPath(item.id, original?.id) + (action === "store" || action === "update" ? "" : "/" + action), {
    ...input, encounter_version: visit.version, item_version: item.version,
    ...(original && { version: original.version }), ...(action === "release" && { order_version: order.version }),
  }, key, action === "update" ? "PATCH" : "POST");
  const creation = action === "store" || action === "amend";
  const status = ({ store: "draft", update: "draft", submit: "submitted", verify: "verified", release: "released", amend: "draft", void: "voided" } as const)[action];
  if (!matchingResult(data, order, item) || data.status !== status || data.version !== (creation ? 1 : original!.version + 1)
    || (creation ? data.author_id !== actor || data.previous_result_id !== (original?.id ?? null) || data.id === original?.id : data.id !== original!.id)
    || (action === "verify" && data.verified_by !== actor)
    || (input.fields && !sameClinicalValue(input.fields, data.fields, "fields"))
    || (input.attachment_ids && !sameClinicalValue([...input.attachment_ids].sort(), data.attachments.map(({ file_id }) => file_id).sort()))) throw invalid();
  return data;
}
