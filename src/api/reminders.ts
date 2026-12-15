import { ApiError, apiFetch } from "@/api/client/apClient";
import type { DirectoryPage } from "@/api/staff";

interface Reminder {
  id: number;
  version: number;
  title: string;
  starts_at: string;
  next_due_at: string | null;
  is_active: boolean;
}

interface ReminderInput {
  title: string;
  body: string | null;
  starts_at: string;
  timezone: "Africa/Lagos";
  frequency: "once" | "daily" | "weekly" | "monthly";
  interval: number;
  occurrence_count: number;
  recipient_ids: number[];
}

export const listReminders = (page: number, signal?: AbortSignal) =>
  apiFetch<DirectoryPage<Reminder>>("/reminders?" + new URLSearchParams({ page: String(page), per_page: "20" }), { signal });

async function writeReminder(path: string, data: ReminderInput | { version: number }, key: string, previous?: Reminder) {
  const response = await apiFetch<{ data: Reminder }>(path, {
    method: "POST", data, headers: { "Idempotency-Key": key },
  });
  const saved = response?.data;
  if (!saved || !Number.isSafeInteger(saved.id) || saved.id < 1 ||
      !Number.isSafeInteger(saved.version) || saved.version < 1 ||
      (previous ? saved.id !== previous.id || saved.version <= previous.version || saved.is_active !== false : saved.is_active !== true)) {
    throw new ApiError("The server did not confirm the saved reminder. Retry the same request.", 200, "invalid_response");
  }
  return response;
}

export const createReminder = (data: ReminderInput, key: string) => writeReminder("/reminders", data, key);
export const cancelReminder = (reminder: Reminder, key: string) =>
  writeReminder(`/reminders/${reminder.id}/cancel`, { version: reminder.version }, key, reminder);
export type { Reminder };
