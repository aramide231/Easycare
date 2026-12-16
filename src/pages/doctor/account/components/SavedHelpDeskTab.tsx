import { useState } from "react";
import { closeHelpDeskRequest, helpDeskRecords, sendHelpDeskRequest, type HelpDeskRecord } from "@/api/staffWorkflows";
import { CommandState, CommandSubmit, LoadState, Pager, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { formFieldTextareaClass } from "@/pages/doctor/patientProfile/lib/formFieldStyles";
import { RequestHistory } from "@/pages/staff/HelpDeskRecords";

type RestrictionAction = { record: HelpDeskRecord | null };

export default function SavedHelpDeskTab() {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const rows = useLoad("my-help-desk:" + page, (signal) => helpDeskRecords(false, page, "", signal));
  const refresh = () => { setPage(1); rows.reload(); };
  const send = useCommand((body: string, key) => sendHelpDeskRequest(user!.id!, body, key), () => {
    setMessage("");
    setNotice("Message sent.");
    refresh();
  });
  const restriction = useCommand(({ record }: RestrictionAction, key) => record
    ? closeHelpDeskRequest(record, null, key) : sendHelpDeskRequest(user!.id!, null, key), (record) => {
    setNotice(record.status === "cancelled" ? "Restriction request cancelled." : "Restriction request sent for review.");
    refresh();
  });
  const pending = rows.data?.pending_restriction;
  const reload = () => window.location.reload();

  return <div className="max-w-3xl">
    <h3 className="text-base font-semibold text-gray-900">Help Desk</h3>
    <p className="mt-2 text-sm text-gray-600">Ask a question, report an issue, or share feedback.</p>
    {notice && <p role="status" className="mt-3 text-sm text-green-700">{notice}</p>}
    <form className="mt-6 space-y-3" onSubmit={(event) => {
      event.preventDefault();
      void send.submit(() => message.trim());
    }}>
      <CommandState command={send} reload={reload} />
      <label className="block text-sm font-medium text-gray-700">Message
        <textarea rows={8} value={message} onChange={(event) => setMessage(event.target.value)} required maxLength={4000}
          disabled={send.locked} placeholder="Enter your message" className={formFieldTextareaClass} />
      </label>
      <CommandSubmit command={send} label="Submit" disabled={!message.trim() && !send.uncertain} />
    </form>
    <section className="mt-10 space-y-3 border-t border-gray-200 pt-8">
      <h4 className="text-sm font-medium text-gray-800">Do you want to request an account restriction?</h4>
      <CommandState command={restriction} reload={reload} />
      {pending && <p className="text-sm text-gray-600">Request #{pending.id} is pending review.</p>}
      <div className="flex flex-wrap gap-3">
        {restriction.uncertain ? <button type="button" className={secondary} disabled={restriction.blocked || restriction.busy}
          onClick={() => void restriction.submit(() => ({ record: null }))}>Retry request</button> : <>
          <button type="button" className={secondary} disabled={!pending || restriction.locked}
            onClick={() => pending && void restriction.submit(() => ({ record: pending }))}>Cancel request</button>
          <button type="button" className="rounded-lg border border-red-300 px-5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            disabled={!rows.data || !!pending || restriction.locked}
            onClick={() => void restriction.submit(() => ({ record: null }))}>Request restriction</button>
        </>}
      </div>
    </section>
    <section className="mt-8 space-y-3">
      <h4 className="font-semibold">Your requests</h4>
      <LoadState {...rows} />
      {rows.data && <><RequestHistory records={rows.data.data} /><Pager meta={rows.data} onPage={setPage} /></>}
    </section>
  </div>;
}
