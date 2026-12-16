import { ApiError, apiFetch } from "@/api/client/apClient";

export interface AttendanceRecord {
  id: number;
  user_id: number;
  staff_name: string;
  staff_code: string | null;
  clock_in_at: string;
  clock_out_at: string | null;
  version: number;
}

export type HelpDeskStatus = "pending" | "resolved" | "declined" | "cancelled";
export interface HelpDeskRecord {
  id: number;
  user_id: number;
  staff_name: string;
  kind: "message" | "restriction";
  status: HelpDeskStatus;
  message: string | null;
  response: string | null;
  created_at: string;
  closed_at: string | null;
  version: number;
}

interface SavedPage<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

const query = (page: number, filters: Record<string, string> = {}) =>
  new URLSearchParams({ page: String(page), ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== "")) });

export const attendanceRecords = (report: boolean, page: number, filters: Record<string, string>, signal: AbortSignal) =>
  apiFetch<SavedPage<AttendanceRecord> & { current: AttendanceRecord | null }>(
    "/attendance/" + (report ? "records" : "mine") + "?" + query(page, filters), { signal });

export const helpDeskRecords = (queue: boolean, page: number, status: string, signal: AbortSignal) =>
  apiFetch<SavedPage<HelpDeskRecord> & { pending_restriction: HelpDeskRecord | null }>(
    "/help-desk/" + (queue ? "queue" : "mine") + "?" + query(page, { status }), { signal });

const invalid = () => new ApiError("The server did not confirm this save. Retry the same submission.", 200, "invalid_response");
async function post<T>(path: string, data: object, key: string) {
  const response = await apiFetch<{ data: T }>(path, { method: "POST", data, headers: { "Idempotency-Key": key } });
  return response?.data;
}

export async function saveAttendance(actor: number, current: number | null, key: string) {
  const data = await post<AttendanceRecord>(current === null ? "/attendance/clock-in" : "/attendance/clock-out",
    current === null ? {} : { attendance_id: current }, key);
  if (!Number.isSafeInteger(data?.id) || data.id < 1 || data.user_id !== actor || !Number.isFinite(Date.parse(data.clock_in_at))
      || (current === null ? data.version !== 1 || data.clock_out_at !== null
        : data.id !== current || data.version !== 2 || !data.clock_out_at || !Number.isFinite(Date.parse(data.clock_out_at)))) throw invalid();
  return data;
}

export async function sendHelpDeskRequest(actor: number, message: string | null, key: string) {
  const data = await post<HelpDeskRecord>(message === null ? "/help-desk/restrictions" : "/help-desk/messages",
    message === null ? {} : { message }, key);
  if (!Number.isSafeInteger(data?.id) || data.id < 1 || data.user_id !== actor || data.version !== 1 || data.status !== "pending"
      || data.kind !== (message === null ? "restriction" : "message") || data.message !== message) throw invalid();
  return data;
}

type HelpDeskReview = { status: "resolved" | "declined"; response: string };
export async function closeHelpDeskRequest(record: HelpDeskRecord, review: HelpDeskReview | null, key: string) {
  const data = await post<HelpDeskRecord>("/help-desk/" + record.id + (review ? "/review" : "/cancel"),
    { version: record.version, ...review }, key);
  if (data?.id !== record.id || data.user_id !== record.user_id || data.kind !== record.kind || data.version !== record.version + 1
      || data.status !== (review?.status ?? "cancelled") || data.response !== (review?.response ?? null)) throw invalid();
  return data;
}
