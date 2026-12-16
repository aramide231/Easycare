import { useState } from "react";
import { Link } from "react-router-dom";
import { closeHelpDeskRequest, helpDeskRecords, type HelpDeskRecord } from "@/api/staffWorkflows";
import { hospitalTime } from "@/api/visits";
import { CommandState, CommandSubmit, LoadState, Pager, control, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { panel } from "@/pages/financial/FinancialRecords";

export const requestTitle = (record: HelpDeskRecord) => record.kind === "message" ? "Support message" : "Account restriction request";

export function RequestHistory({ records, showStaff = false, action }: {
  records: HelpDeskRecord[];
  showStaff?: boolean;
  action?: (record: HelpDeskRecord) => React.ReactNode;
}) {
  return records.length ? <ul className="divide-y rounded-lg border px-4">
    {records.map((record) => <li key={record.id} className="space-y-2 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">{requestTitle(record)} #{record.id}</h3>
        <span className="text-sm capitalize text-gray-700">{record.status}</span>
      </div>
      <p className="text-sm text-gray-600">{showStaff && <>{record.staff_name} · </>}{hospitalTime(record.created_at)}</p>
      {record.message && <p className="whitespace-pre-wrap break-words text-sm">{record.message}</p>}
      {record.response && <div className="space-y-1 rounded-lg bg-slate-50 p-3 text-sm">
        <h4 className="font-medium">Help Desk response</h4>
        <p className="whitespace-pre-wrap break-words">{record.response}</p>
      </div>}
      {action?.(record)}
    </li>)}
  </ul> : <p className="text-sm text-gray-600">No requests found.</p>;
}

function ReviewForm({ record, onSaved, onReload, onClose }: {
  record: HelpDeskRecord; onSaved: () => void; onReload: () => void; onClose: () => void;
}) {
  const [status, setStatus] = useState<"resolved" | "declined">("resolved");
  const [response, setResponse] = useState("");
  const command = useCommand((input: { status: "resolved" | "declined"; response: string }, key) =>
    closeHelpDeskRequest(record, input, key), onSaved);

  return <form className="space-y-3 rounded-lg border p-4" onSubmit={(event) => {
    event.preventDefault();
    void command.submit(() => ({ status, response: response.trim() }));
  }}>
    <CommandState command={command} reload={onReload} />
    {record.kind === "restriction" && <p className="text-sm text-gray-600">
      Use <Link className="text-[#573FD1] underline" to="/admin/users">Staff Administration</Link> for any account access change. Record the outcome here.
    </p>}
    <fieldset className="space-y-3" disabled={command.locked}>
      {record.kind === "restriction" && <label className="block text-sm">Outcome
        <select className={control} value={status} onChange={(event) => setStatus(event.target.value === "declined" ? "declined" : "resolved")}>
          <option value="resolved">Resolved</option>
          <option value="declined">Declined</option>
        </select>
      </label>}
      <label className="block text-sm">Response<textarea className={control} rows={3} required maxLength={2000}
        value={response} onChange={(event) => setResponse(event.target.value)} /></label>
    </fieldset>
    <div className="flex flex-wrap gap-2">
      <CommandSubmit command={command} disabled={!response.trim() && !command.uncertain} label="Save response" />
      <button type="button" className={secondary} disabled={command.busy || command.uncertain} onClick={onClose}>Close</button>
    </div>
  </form>;
}

export default function HelpDeskQueue() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const [selected, setSelected] = useState<number>();
  const [notice, setNotice] = useState("");
  const allowed = !!user?.permissions?.includes("staff.manage");
  const rows = useLoad("help-desk-queue:" + status + ":" + page, (signal) => helpDeskRecords(true, page, status, signal), allowed);
  const reload = () => { setSelected(undefined); rows.reload(); };

  if (!allowed) return <p role="alert">Your account needs staff administration access.</p>;
  return <section className={panel}>
    <h1 className="text-xl font-semibold">Help Desk Queue</h1>
    <label className="block max-w-xs text-sm">Status
      <select className={control} value={status} onChange={(event) => {
        setStatus(event.target.value); setPage(1); setSelected(undefined); setNotice("");
      }}>
        <option value="pending">Pending</option><option value="resolved">Resolved</option>
        <option value="declined">Declined</option><option value="cancelled">Cancelled</option><option value="">All requests</option>
      </select>
    </label>
    {notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
    <LoadState {...rows} />
    {rows.data && <>
      <RequestHistory records={rows.data.data} showStaff action={(record) => {
        if (record.status !== "pending") return null;
        return selected === record.id ? <ReviewForm record={record} key={record.version}
          onSaved={() => { setNotice("Response saved."); setPage(1); reload(); }} onReload={reload} onClose={() => setSelected(undefined)} />
          : <button type="button" className={secondary} onClick={() => setSelected(record.id)}>Review</button>;
      }} />
      <Pager meta={rows.data} onPage={(next) => { setPage(next); setSelected(undefined); }} />
    </>}
  </section>;
}
