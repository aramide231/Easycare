import { useState } from "react";
import { cancelReminder, createReminder, listReminders, reminderRecipients, updateReminder, type ReminderInput, type Reminder } from "@/api/reminders";
import { HOSPITAL_TIMEZONE, hospitalInstant, hospitalInput, hospitalTime } from "@/api/visits";
import { CommandState, LoadState, control, primary, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import TablePagination from "@administrative/shared/components/TablePagination";

type Frequency = "once" | "daily" | "weekly" | "monthly";

function ReminderForm({ staffId, reminder, onSaved, onClose }: {
  staffId: number; reminder?: Reminder; onSaved: () => void; onClose: () => void;
}) {
  const { user } = useAuth();
  const canAssign = !!user?.permissions?.includes("reminders.assign");
  const canReceive = !!user?.permissions?.includes("notifications.view");
  const staff = useLoad("reminder-recipients:" + staffId, reminderRecipients, canAssign);
  const [recipients, setRecipients] = useState(reminder?.recipient_ids ?? (canReceive ? [staffId] : []));
  const [title, setTitle] = useState(reminder?.title ?? "");
  const [body, setBody] = useState(reminder?.body ?? "");
  const [start, setStart] = useState(hospitalInput(reminder?.starts_at ?? null));
  const [end, setEnd] = useState(hospitalInput(reminder?.ends_at ?? null));
  const [frequency, setFrequency] = useState<Frequency>(reminder?.frequency ?? "once");
  const [interval, setIntervalValue] = useState(reminder?.interval ?? 1);
  const [count, setCount] = useState(reminder?.occurrence_count ?? 2);
  const command = useCommand((input: ReminderInput, key) =>
    reminder ? updateReminder(reminder, input, key) : createReminder(input, key), onSaved);
  const options = [...(canReceive ? [{ id: staffId, name: "Me" }] : []), ...(staff.data ?? []).filter((person) => person.id !== staffId)];
  const missing = recipients.filter((id) => !options.some((person) => person.id === id));
  return <form className="space-y-4 rounded-xl border bg-white p-5" onSubmit={(event) => {
    event.preventDefault();
    void command.submit(() => ({
      title: title.trim(), body: body.trim() || null, starts_at: hospitalInstant(start),
      timezone: HOSPITAL_TIMEZONE, frequency, interval: frequency === "once" ? 1 : interval, occurrence_count: frequency === "once" ? 1 : count,
      recipient_ids: recipients, ends_at: end ? hospitalInstant(end) : null,
    }));
  }}>
    {reminder && <p className="text-sm">Editing restarts the schedule. Choose a future start to avoid repeat alerts.</p>}
    <CommandState command={command} reload={onClose} />
    <fieldset className="grid gap-4 sm:grid-cols-2" disabled={command.locked}>
      <label className="text-sm font-medium">Title<input className={control} required maxLength={191} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
      <label className="text-sm font-medium">First reminder (Africa/Lagos)<input className={control} type="datetime-local" required value={start} onChange={(event) => setStart(event.target.value)} /></label>
      <label className="text-sm font-medium">Repeat<select className={control} value={frequency} onChange={(event) => setFrequency(event.target.value as Frequency)}>
        <option value="once">Once</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option>
      </select></label>
      {frequency !== "once" && <label className="text-sm font-medium">Occurrences<input className={control} type="number" required min={1} max={366} value={count}
        onChange={(event) => setCount(Number(event.target.value))} /></label>}
      {frequency !== "once" && <label className="text-sm font-medium">Repeat interval<input className={control} type="number"
        required min={1} max={365} value={interval} onChange={(event) => setIntervalValue(Number(event.target.value))} /></label>}
      <label className="text-sm font-medium">Ends at (optional, Africa/Lagos)<input className={control} type="datetime-local"
        value={end} onChange={(event) => setEnd(event.target.value)} /></label>
      {canAssign && <div className="sm:col-span-2">
        <LoadState {...staff} />
        <label className="text-sm font-medium">Recipients (up to 50)
          <select multiple className={control} required value={recipients.map(String)}
            onChange={(event) => setRecipients(Array.from(event.target.selectedOptions, (option) => Number(option.value)))}>
            {options.map((person) => <option key={person.id} value={person.id}>{person.name} (#{person.id})</option>)}
            {missing.map((id) => <option key={id} value={id}>Staff #{id}</option>)}
          </select>
        </label>
        {recipients.length > 50 && <p role="alert">Choose up to 50 recipients.</p>}
      </div>}
      <label className="text-sm font-medium sm:col-span-2">Message<textarea className={control} maxLength={4000} value={body} onChange={(event) => setBody(event.target.value)} /></label>
    </fieldset>
    <button className={primary} disabled={command.busy || command.blocked || !recipients.length || recipients.length > 50}>
      {command.busy ? "Saving..." : command.uncertain ? "Retry save" : reminder ? "Update reminder" : "Save reminder"}
    </button>
    {reminder && <button type="button" className={secondary + " ml-2"} disabled={command.locked} onClick={onClose}>Cancel</button>}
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
  const [editing, setEditing] = useState<Reminder>();
  const [revision, setRevision] = useState(0);
  const reset = () => { setEditing(undefined); setRevision((value) => value + 1); reminders.reload(); };
  const [saved, setSaved] = useState(false);
  const canView = user?.permissions?.includes("reminders.view") ?? false;
  const reminders = useLoad("staff-reminders:" + page, (signal) => listReminders(page, signal), canView);
  const canManage = user?.permissions?.includes("reminders.manage");
  if (!canView) return <p role="alert">Your account needs reminder access.</p>;

  return <section className="space-y-4">
    <h1 className="text-xl font-semibold text-gray-900">{scheduleOnly ? "Reminder Schedule" : "Set Reminder"}</h1>
    {(!scheduleOnly || editing) && canManage && typeof user?.id === "number" &&
      (user.permissions?.includes("notifications.view") || user.permissions?.includes("reminders.assign")) &&
      <ReminderForm key={editing?.id + ":" + revision} staffId={user.id} reminder={editing} onClose={reset}
        onSaved={() => { setSaved(true); setPage(1); reset(); }} />}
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
            {canManage && reminder.is_active && !editing && <div className="flex gap-2">
              {(user?.permissions?.includes("reminders.assign") || user?.permissions?.includes("notifications.view") &&
                reminder.recipient_ids.every((id) => id === user.id)) &&
                <button type="button" className={secondary} onClick={() => { setSaved(false); setEditing(reminder); }}>Edit reminder</button>}
              <CancelAction reminder={reminder} reload={reminders.reload} />
            </div>}
          </li>)}
        </ul>
        <TablePagination currentPage={reminders.data.meta.current_page} totalPages={reminders.data.meta.last_page}
          onPageChange={setPage} />
      </>}
    </div>
  </section>;
}
