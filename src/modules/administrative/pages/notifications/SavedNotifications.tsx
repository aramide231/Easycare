import { useState } from "react";
import { listNotifications, setNotificationRead, snoozeNotification, type StaffNotification } from "@/api/notifications";
import { hospitalInstant, hospitalTime } from "@/api/visits";
import { control, secondary, LoadState, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import TablePagination from "@administrative/shared/components/TablePagination";

function ReadAction({ message, reload }: { message: StaffNotification; reload: () => void }) {
  const [snoozing, setSnoozing] = useState(false);
  const [until, setUntil] = useState("");
  const command = useCommand((time: string, key) => time ? snoozeNotification(message, time, key) : setNotificationRead(message, key), reload);
  return <div className="mt-2">
    {command.error && <p role="alert" className="text-sm text-red-700">{command.error}</p>}
    {snoozing ? <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
      event.preventDefault();
      void command.submit(() => hospitalInstant(until));
    }}>
      <label className="text-sm">Snooze until (Africa/Lagos)<input type="datetime-local" className={control} required
        disabled={command.locked} value={until} onChange={(event) => setUntil(event.target.value)} /></label>
      <button className={secondary} disabled={command.busy || command.blocked}>{command.uncertain ? "Retry" : "Save"}</button>
      <button className={secondary} type="button" disabled={command.locked} onClick={() => setSnoozing(false)}>Cancel</button>
    </form> : <>
    <button type="button" disabled={command.busy || command.blocked} className="text-sm text-[#573FD1] underline disabled:opacity-50"
      onClick={() => void command.submit(() => "")}>
      {command.busy ? "Saving…" : command.uncertain ? "Retry update" : message.is_read ? "Mark unread" : "Mark read"}
    </button>
    {message.is_current && <button type="button" className="ml-3 text-sm text-[#573FD1] underline" disabled={command.locked}
      onClick={() => setSnoozing(true)}>Snooze</button>}
    </>}
    {command.blocked && <button type="button" className="ml-3 text-sm underline" onClick={reload}>Reload</button>}
  </div>;
}

export default function SavedNotifications() {
  const { user } = useAuth();
  const [state, setState] = useState("inbox");
  const [page, setPage] = useState(1);
  const canView = user?.permissions?.includes("notifications.view") ?? false;
  const notifications = useLoad(`staff-notifications:${state}:${page}`, (signal) => listNotifications(page, state, signal), canView);
  const canUpdate = user?.permissions?.includes("notifications.update");
  if (!canView) return <p role="alert">Your account needs notification access.</p>;

  return <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
      <h1 className="text-lg font-semibold text-gray-900">Notifications</h1>
      <select aria-label="Notification status" className="rounded-lg border bg-white px-3 py-2 text-sm" value={state}
        onChange={(event) => { setState(event.target.value); setPage(1); }}>
        <option value="inbox">Inbox</option><option value="unread">Unread</option><option value="read">Read</option>
        <option value="snoozed">Snoozed</option>
      </select>
    </div>
    <LoadState {...notifications} />
    {notifications.data && <>
      {!notifications.data.data.length && <p className="py-5 text-sm text-gray-500">No notifications.</p>}
      <ul className="divide-y">
        {notifications.data.data.map((message) => <li key={message.id} className="py-4">
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className={message.is_read ? "font-medium" : "font-semibold"}>{message.title}</h2>
            <p className="text-sm text-gray-500">{hospitalTime(state === "snoozed" ? message.available_at : message.due_at)}</p>
          </div>
          {message.body && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-600">{message.body}</p>}
          {canUpdate && <ReadAction key={message.version} message={message} reload={notifications.reload} />}
        </li>)}
      </ul>
      <TablePagination currentPage={notifications.data.meta.current_page} totalPages={notifications.data.meta.last_page}
        onPageChange={setPage} className="mt-4" />
    </>}
  </section>;
}
