import { useState } from "react";
import { cancelReminder, createReminder, listReminders, type Reminder } from "@/api/reminders";
import { HOSPITAL_TIMEZONE, hospitalInstant, hospitalTime } from "@/api/visits";
import { LoadState, control, primary, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import TablePagination from "@administrative/shared/components/TablePagination";

type Frequency = "once" | "daily" | "weekly" | "monthly";

function ReminderForm({ staffId, onSaved }: { staffId: number; onSaved: () => void }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [start, setStart] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("once");
  const [count, setCount] = useState(2);
  const command = useCommand(createReminder, () => {
    setTitle(""); setBody(""); setStart(""); setFrequency("once"); setCount(2);
    onSaved();
  });

  return <form className="space-y-4 rounded-xl border bg-white p-5" onSubmit={(event) => {
    event.preventDefault();
    void command.submit(() => ({
      title: title.trim(), body: body.trim() || null, starts_at: hospitalInstant(start),
      timezone: HOSPITAL_TIMEZONE, frequency, interval: 1, occurrence_count: frequency === "once" ? 1 : count,
      recipient_ids: [staffId],
    }));
  }}>
    <fieldset className="grid gap-4 sm:grid-cols-2" disabled={command.locked}>
      <label className="text-sm font-medium">Title<input className={control} required maxLength={191} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label className="text-sm font-medium">First reminder (Africa/Lagos)<input className={control} type="datetime-local" required value={start} onChange={(event) => setStart(event.target.value)} /></label>
      <label className="text-sm font-medium">Repeat<select className={control} value={frequency} onChange={(event) => setFrequency(event.target.value as Frequency)}>
        <option value="once">Once</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
      </select></label>
      {frequency !== "once" && <label className="text-sm font-medium">Occurrences<input className={control} type="number" required min={2} max={366} value={count}
        onChange={(event) => setCount(Number(event.target.value))} /></label>}
      <label className="text-sm font-medium sm:col-span-2">Message<textarea className={control} maxLength={4000} value={body} onChange={(event) => setBody(event.target.value)} /></label>
    </fieldset>
    {command.error && <p role="alert" className="text-sm text-red-700">{command.error}</p>}
    <button className={primary} disabled={command.busy || command.blocked}>
      {command.busy ? "Saving…" : command.uncertain ? "Retry save" : "Save reminder for me"}
    </button>
  </form>;
}

function CancelAction({ reminder, reload }: { reminder: Reminder; reload: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const command = useCommand(cancelReminder, reload);
  if (!confirm) return <button className={secondary} type="button" onClick={() => setConfirm(true)}>Cancel reminder</button>;
  return <div className="mt-2 flex flex-wrap items-center gap-2">
    <button type="button" className={secondary} disabled={command.busy || command.blocked}
      onClick={() => void command.submit(() => reminder)}>{command.uncertain ? "Retry cancellation" : "Confirm cancellation"}</button>
    {command.blocked ? <button type="button" className={secondary} onClick={reload}>Reload</button>
      : <button type="button" className={secondary} disabled={command.locked} onClick={() => setConfirm(false)}>Keep reminder</button>}
    {command.error && <p role="alert" className="text-sm text-red-700">{command.error}</p>}
  </div>;
}

export default function SavedReminders({ scheduleOnly = false }: { scheduleOnly?: boolean }) {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [saved, setSaved] = useState(false);
  const canView = user?.permissions?.includes("reminders.view") ?? false;
  const reminders = useLoad("staff-reminders:" + page, (signal) => listReminders(page, signal), canView);
  const canManage = user?.permissions?.includes("reminders.manage");
  if (!canView) return <p role="alert">Your account needs reminder access.</p>;

  return <section className="space-y-4">
    <h1 className="text-xl font-semibold text-gray-900">{scheduleOnly ? "Reminder Schedule" : "Set Reminder"}</h1>
    {!scheduleOnly && canManage && typeof user?.id === "number" && user.permissions?.includes("notifications.view") && <ReminderForm staffId={user.id} onSaved={() => {
      setSaved(true); setPage(1); reminders.reload();
    }} />}
    {saved && <p role="status" className="text-sm text-green-700">Reminder scheduled.</p>}
    <div className="rounded-xl border bg-white p-5">
      <h2 className="font-semibold">My reminders</h2>
      <LoadState {...reminders} />
      {reminders.data && <>
        {!reminders.data.data.length && <p className="py-4 text-sm text-gray-500">No reminders.</p>}
        <ul className="divide-y">
          {reminders.data.data.map((reminder) => <li key={reminder.id} className="py-4">
            <h3 className="font-medium">{reminder.title}</h3>
            <p className="mb-2 text-sm text-gray-600">
              {!reminder.is_active ? "Cancelled" : reminder.next_due_at ? "Next: " + hospitalTime(reminder.next_due_at) : "Schedule complete"}
            </p>
            {canManage && reminder.is_active && <CancelAction reminder={reminder} reload={reminders.reload} />}
          </li>)}
        </ul>
        <TablePagination currentPage={reminders.data.meta.current_page} totalPages={reminders.data.meta.last_page}
          onPageChange={setPage} />
      </>}
    </div>
  </section>;
}
