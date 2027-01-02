import { ApiError, apiFetch } from "./client/apClient";

export interface ConfirmedService { id: number; version: 1; encounter_id: number; service_id: number; name: string; quantity: string; occurred_at: string; confirmed_by: string; recorded_at: string }
export interface ServiceOption { id: number; name: string; category: string; priced: boolean }
export interface ConfirmServiceInput { encounter_version: number; service_id: number; quantity: string; occurred_at: string; current_password: string }

export const canConfirmServices = (permissions: readonly string[] = []) =>
  ["patients.view", "encounters.view", "billing.sources.record"].every((code) => permissions.includes(code));

const path = (visit: number) => "/encounters/" + visit + "/services";

export async function visitServices(visit: number, signal: AbortSignal) {
  const { data } = await apiFetch<{ data: { confirmed: ConfirmedService[]; services: ServiceOption[] } }>(path(visit), { signal });
  if (!Array.isArray(data?.confirmed) || !Array.isArray(data.services) || data.confirmed.some((row) => row.encounter_id !== visit)) {
    throw new ApiError("Unable to confirm the saved records.", 200, "invalid_response");
  }
  return data;
}

export async function confirmService(visit: number, input: ConfirmServiceInput, key: string) {
  const { data } = await apiFetch<{ data: ConfirmedService }>(path(visit), { method: "POST", data: input, headers: { "Idempotency-Key": key } });
  if (!data || !Number.isSafeInteger(data.id) || data.id < 1 || data.encounter_id !== visit || data.service_id !== input.service_id) {
    throw new ApiError("The server did not confirm this save. Retry the same submission.", 200, "invalid_response");
  }
  return data;
}
