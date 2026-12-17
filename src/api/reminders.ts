import { ApiError, apiFetch } from "@/api/client/apClient";
import type { DirectoryPage } from "@/api/staff";

interface Reminder extends ReminderInput {
  id: number;
  version: number;
  owner_id: number;
  next_due_at: string | null;
  is_active: boolean;
}

export interface ReminderInput {
  ends_at?: string | null;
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

export async function reminderRecipients(signal: AbortSignal) {
  type Recipient = { id: number; name: string };
  const recipients: Recipient[] = [];
  for (let page = 1; ; page++) {
    const result = await apiFetch<{ data: Recipient[]; current_page: number; last_page: number }>(
      "/reminders/recipients?per_page=100&page=" + page, { signal });
    if (result?.current_page !== page || !Number.isSafeInteger(result.last_page) || !Array.isArray(result.data))
      throw new ApiError("Unable to load staff.", 200, "invalid_response");
    recipients.push(...result.data);
    if (page >= result.last_page) return recipients;
  }
}

async function writeReminder(path: string, data: ReminderInput | { version: number }, key: string, previous?: Reminder) {
  const response = await apiFetch<{ data: Reminder }>(path, {
    method: previous && "recipient_ids" in data ? "PATCH" : "POST", data, headers: { "Idempotency-Key": key },
  });
  const saved = response?.data;
  if (!saved || !Number.isSafeInteger(saved.id) || saved.id < 1 ||
      saved.version !== (previous?.version ?? 0) + 1 || (previous && saved.id !== previous.id) ||
      saved.is_active !== ("recipient_ids" in data) ||
      ("recipient_ids" in data && (!Array.isArray(saved.recipient_ids) || saved.recipient_ids.length !== data.recipient_ids.length ||
        !data.recipient_ids.every((id) => saved.recipient_ids.includes(id))))) {
    throw new ApiError("The server did not confirm the saved reminder. Retry the same request.", 200, "invalid_response");
  }
  return response;
}

export const createReminder = (data: ReminderInput, key: string) => writeReminder("/reminders", data, key);
export const updateReminder = (reminder: Reminder, data: ReminderInput, key: string) =>
  writeReminder("/reminders/" + reminder.id, { ...data, version: reminder.version }, key, reminder);
export const cancelReminder = (reminder: Reminder, key: string) =>
  writeReminder(`/reminders/${reminder.id}/cancel`, { version: reminder.version }, key, reminder);
export type { Reminder };
