import { ApiError, apiFetch } from "@/api/client/apClient";
import type { DirectoryPage } from "@/api/staff";

export interface StaffNotification {
  id: number;
  version: number;
  title: string;
  body: string | null;
  due_at: string;
  available_at: string;
  is_read: boolean;
  is_current: boolean;
}

export const notificationSummary = (signal?: AbortSignal) =>
  apiFetch<{ data: { unread_count: number } }>("/notifications/summary", { signal });

export const listNotifications = (page: number, state: string, signal?: AbortSignal) =>
  apiFetch<DirectoryPage<StaffNotification>>("/notifications?" + new URLSearchParams({
    page: String(page), per_page: "20", state,
  }), { signal });

export async function snoozeNotification(notification: StaffNotification, until: string, key: string) {
  const response = await apiFetch<{ data: StaffNotification }>("/notifications/" + notification.id + "/snooze", {
    method: "POST", data: { version: notification.version, snooze_until: until }, headers: { "Idempotency-Key": key },
  });
  const saved = response?.data;
  if (saved?.id !== notification.id || saved.version !== notification.version + 1 || saved.is_read !== false ||
      Date.parse(saved.available_at) !== Date.parse(until))
    throw new ApiError("The server did not confirm the snooze time.", 200, "invalid_response");
  return response;
}

export async function setNotificationRead(notification: StaffNotification, key: string) {
  const action = notification.is_read ? "unread" : "read";
  const response = await apiFetch<{ data: StaffNotification }>(`/notifications/${notification.id}/${action}`, {
    method: "POST", data: { version: notification.version }, headers: { "Idempotency-Key": key },
  });
  if (response?.data?.id !== notification.id || response.data.version <= notification.version ||
      response.data.is_read === notification.is_read) {
    throw new ApiError("The server did not confirm the notification update. Retry the same request.", 200, "invalid_response");
  }
  return response;
}
