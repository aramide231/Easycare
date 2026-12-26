import { useState } from "react";
import { Link } from "react-router-dom";
import { closeHelpDeskRequest, helpDeskRecords, type HelpDeskRecord } from "@/api/staffWorkflows";
import { hospitalTime } from "@/api/visits";
import { toast } from "react-toastify";
import { AdminModal, Badge, EmptyState, ModalBody, ModalFooter, PageFooter, PageHeader, TableSkeleton, adminCard, adminControl, adminSecondary, modalForm, type Tone } from "@/components/admin/adminUi";
import { CommandState, CommandSubmit, LoadState, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

export const requestTitle = (record: HelpDeskRecord) => record.kind === "message" ? "Support message" : "Account restriction request";

const statusTone: Record<string, Tone> = { pending: "amber", resolved: "green", declined: "red" };
const RequestStatus = ({ value }: { value: string }) => <Badge tone={statusTone[value] ?? "gray"}><span className="capitalize">{value}</span></Badge>;

export function RequestHistory({ records }: { records: HelpDeskRecord[] }) {
  return records.length ? <ul className="divide-y rounded-lg border px-4">
    {records.map((record) => <li key={record.id} className="space-y-2 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">{requestTitle(record)} #{record.id}</h3>
        <RequestStatus value={record.status} />
      </div>
      <p className="text-sm text-gray-600">{hospitalTime(record.created_at)}</p>
      {record.message && <p className="whitespace-pre-wrap break-words text-sm">{record.message}</p>}
      {record.response && <div className="space-y-1 rounded-lg bg-slate-50 p-3 text-sm">
        <h4 className="font-medium">Help Desk response</h4>
        <p className="whitespace-pre-wrap break-words">{record.response}</p>
      </div>}
    </li>)}
  </ul> : <p className="text-sm text-gray-600">No requests found.</p>;
}

function ReviewDialog({ record, onSaved, onReload, onClose }: {
  record: HelpDeskRecord; onSaved: () => void; onReload: () => void; onClose: () => void;
}) {
  const [status, setStatus] = useState<"resolved" | "declined">("resolved");
  const [response, setResponse] = useState("");
  const command = useCommand((input: { status: "resolved" | "declined"; response: string }, key) =>
    closeHelpDeskRequest(record, input, key), onSaved);
  const pending = record.status === "pending";

  return <AdminModal open onClose={onClose} guard={!!response.trim()} closeDisabled={command.busy || command.uncertain}
    title={requestTitle(record) + " #" + record.id} description={record.staff_name + " · " + hospitalTime(record.created_at)}>
    <form className={modalForm} onSubmit={(event) => {
      event.preventDefault();
      if (pending) void command.submit(() => ({ status, response: response.trim() }));
    }}>
      <ModalBody>
        <RequestStatus value={record.status} />
        {record.message && <p className="whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-4 text-sm text-gray-900">{record.message}</p>}
        {record.response && <div className="text-sm"><h3 className="font-medium text-gray-700">Help Desk response</h3>
          <p className="mt-1 whitespace-pre-wrap break-words">{record.response}</p></div>}
        {pending && <>
          <CommandState command={command} reload={onReload} />
          {record.kind === "restriction" && <p className="text-sm text-gray-600">
            To change this person's access, use <Link className="font-medium text-[#573FD1] underline" to="/admin/users">Staff Accounts</Link>. Record the outcome here.
          </p>}
          <fieldset className="space-y-4" disabled={command.locked}>
            {record.kind === "restriction" && <label className="block text-sm font-medium text-gray-700">Outcome
              <select className={adminControl} value={status} onChange={(event) => setStatus(event.target.value === "declined" ? "declined" : "resolved")}>
                <option value="resolved">Resolved</option>
                <option value="declined">Declined</option>
              </select>
            </label>}
            <label className="block text-sm font-medium text-gray-700">Response<textarea className={cn(adminControl, "h-auto py-2")} rows={4} required maxLength={2000}
              value={response} onChange={(event) => setResponse(event.target.value)} /></label>
          </fieldset>
        </>}
      </ModalBody>
      <ModalFooter>
        <button type="button" className={adminSecondary} disabled={command.busy || command.uncertain} onClick={onClose}>{pending ? "Cancel" : "Close"}</button>
        {pending && <CommandSubmit command={command} disabled={!response.trim() && !command.uncertain} label="Save response" />}
      </ModalFooter>
    </form>
  </AdminModal>;
}

const tabs = [["pending", "Pending"], ["resolved", "Resolved"], ["declined", "Declined"], ["cancelled", "Cancelled"], ["", "All"]] as const;

export default function HelpDeskQueue() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const [selected, setSelected] = useState<HelpDeskRecord | null>(null);
  const allowed = !!user?.permissions?.includes("staff.manage");
  const rows = useLoad("help-desk-queue:" + status + ":" + page, (signal) => helpDeskRecords(true, page, status, signal), allowed);
  const reload = () => { setSelected(null); rows.reload(); };

  if (!allowed) return <p role="alert">Your account needs staff administration access.</p>;
  return <section>
    <PageHeader title="Help Desk" description="Messages and account requests from staff." />
    <div className={adminCard}>
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2 border-b border-gray-200 p-4">
        {tabs.map(([value, name]) => <button key={value} type="button" aria-pressed={status === value} onClick={() => { setStatus(value); setPage(1); }}
          className={"rounded-full px-3.5 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#573FD1] " + (status === value ? "bg-[#573FD1] text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200")}>{name}</button>)}
      </div>
      {rows.loading ? <TableSkeleton label="Loading requests..." /> : rows.error && <div className="p-4"><LoadState {...rows} /></div>}
      {rows.data && <>
        {rows.data.data.length ? <ul className="divide-y divide-gray-100">
          {rows.data.data.map((record) => <li key={record.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 hover:bg-gray-50">
            <div className="min-w-0 flex-1 basis-60">
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-medium text-gray-900">{requestTitle(record)} #{record.id}</h2><RequestStatus value={record.status} /></div>
              <p className="mt-0.5 text-xs text-gray-500">{record.staff_name} · {hospitalTime(record.created_at)}</p>
              {record.message && <p className="mt-1.5 line-clamp-2 break-words text-sm text-gray-600">{record.message}</p>}
            </div>
            <button type="button" className={adminSecondary} aria-label={(record.status === "pending" ? "Review" : "View") + " request " + record.id} onClick={() => setSelected(record)}>{record.status === "pending" ? "Review" : "View"}</button>
          </li>)}
        </ul> : <EmptyState title={status === "pending" ? "Nothing waiting" : "No requests found"}>{status === "pending" ? "New staff requests appear here." : "Choose another status to see more."}</EmptyState>}
        <PageFooter label="Help desk pages" summary={rows.data.total + " request" + (rows.data.total === 1 ? "" : "s")} page={rows.data.current_page} lastPage={rows.data.last_page} onPage={setPage} />
      </>}
    </div>
    {selected && <ReviewDialog record={selected} key={selected.id + ":" + selected.version}
      onSaved={() => { toast.success("Response saved."); setPage(1); reload(); }} onReload={reload} onClose={() => setSelected(null)} />}
  </section>;
}
