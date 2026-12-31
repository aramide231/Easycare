import { useState, type ReactNode } from "react";
import { allergySeverities, getAllergies, type AllergyEntry, type AllergyList, type RecordReceipt } from "@/api/patients";
import { AdminModal } from "@/components/admin/adminUi";
import { useAuth } from "@/context/AuthContext";
import PatientCommandForm from "./PatientCommandForm";
import { PatientLoadState, patientControl, patientPrimary, patientSecondary, usePatientLoad } from "./patientWorkspace";

const time = (value: string) => new Date(value).toLocaleString("en-GB", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" });
const current = (list: AllergyList) => list.entries.filter((entry) => entry.kind === "allergy" && !entry.error_at);
const severityLabel = (value: string | null) => value === "unknown" || !value ? "Severity unknown" : value.replace(/^./, (first) => first.toUpperCase());
const tone = { not_asked: "border-amber-300 bg-amber-50 text-amber-900", none_known: "border-green-200 bg-green-50 text-green-900", listed: "border-red-300 bg-red-50 text-red-900" };

/** The current answer in words: not asked yet, no known allergies, or the list itself. */
export function AllergySummary({ list, children }: { list: AllergyList; children?: ReactNode }) {
  const confirmed = list.entries[0];
  return <section aria-label="Allergies" className={"space-y-3 rounded-lg border p-4 text-sm " + tone[list.status]}>
    {list.status === "not_asked" && <p><strong>Allergies: not asked yet.</strong> Nobody has recorded whether this patient has allergies.</p>}
    {list.status === "none_known" && <p><strong>No known allergies.</strong> Confirmed by {confirmed.recorded_by ?? "staff"} on {time(confirmed.recorded_at)}.</p>}
    {list.status === "listed" && <><p className="font-semibold">Allergies</p><ul className="list-disc space-y-1 pl-5">{current(list).map((entry) => <li key={entry.id} className="break-words">
      <strong>{entry.substance}</strong> · {severityLabel(entry.severity)}{entry.reaction ? " · " + entry.reaction : " · Reaction not recorded"}</li>)}</ul></>}
    {children}
  </section>;
}

type Dialog = { kind: "add" } | { kind: "none" } | { kind: "error"; entry: AllergyEntry };

export function AllergyRecords({ patientId, onSaved }: { patientId: number; onSaved?: (receipt: RecordReceipt) => void }) {
  const { user } = useAuth();
  const list = usePatientLoad("allergy-records-" + patientId, (signal) => getAllergies(patientId, signal));
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [substance, setSubstance] = useState("");
  const [reaction, setReaction] = useState("");
  const [severity, setSeverity] = useState("");
  const [asked, setAsked] = useState(false);
  const canRecord = !!user?.permissions?.includes("patients.allergies.record");
  const data = list.data?.data;
  const open = (next: Dialog) => { setSubstance(""); setReaction(""); setSeverity(""); setAsked(false); setDialog(next); };
  const saved = (receipt: RecordReceipt) => { setDialog(null); list.reload(); onSaved?.(receipt); };
  const form = { onSaved: saved, onReload: () => { setDialog(null); list.reload(); } };
  const patient = data && { id: patientId, version: data.patient_version };
  return <section className="space-y-5" aria-label="Allergy list">
    <PatientLoadState {...list} />
    {data && <><AllergySummary list={data} />
      {canRecord && <div className="flex flex-wrap gap-3"><button type="button" className={patientPrimary} onClick={() => open({ kind: "add" })}>Add allergy</button>
        {data.status === "not_asked" && <button type="button" className={patientSecondary} onClick={() => open({ kind: "none" })}>Record no known allergies</button>}</div>}
      <h3 className="font-semibold">Entries</h3>
      {data.entries.length === 0 && <p className="text-sm text-slate-500">Nothing recorded yet.</p>}
      {data.entries.map((entry) => <article key={entry.id} className="space-y-2 rounded-lg border p-4 text-sm">
        <div className="flex flex-wrap justify-between gap-2"><p className={"break-words font-medium" + (entry.error_at ? " text-slate-500 line-through" : "")}>{entry.kind === "none_known" ? "No known allergies" : entry.substance + " · " + severityLabel(entry.severity)}</p>
          {entry.error_at && <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">Recorded in error</span>}</div>
        {entry.reaction && <p className="whitespace-pre-wrap break-words">Reaction: {entry.reaction}</p>}
        <p className="text-xs text-slate-500">Recorded by {entry.recorded_by ?? "staff"} · {time(entry.recorded_at)}</p>
        {entry.error_at ? <p className="whitespace-pre-wrap break-words text-slate-600">Marked as an error by {entry.error_by ?? "staff"} · {time(entry.error_at)}: {entry.error_reason}</p>
          : canRecord && <button type="button" className={patientSecondary} onClick={() => open({ kind: "error", entry })}>Mark as error</button>}
      </article>)}</>}
    {dialog && patient && <AdminModal open guard onClose={() => setDialog(null)} title={dialog.kind === "add" ? "Add allergy" : dialog.kind === "none" ? "Record no known allergies" : "Mark entry as an error"}>
      <div data-modal-body className="overflow-y-auto p-6">
        {dialog.kind === "add" && <PatientCommandForm patient={patient} action="allergies.store" data={{ substance, reaction: reaction || null, severity }} label="Save allergy" {...form}>
          <label className="block text-sm font-medium">Substance *<input className={patientControl} required maxLength={191} value={substance} onChange={(event) => setSubstance(event.target.value)} /></label>
          <label className="block text-sm font-medium">Reaction, if known<input className={patientControl} maxLength={500} value={reaction} onChange={(event) => setReaction(event.target.value)} /></label>
          <label className="block text-sm font-medium">Severity *<select className={patientControl} required value={severity} onChange={(event) => setSeverity(event.target.value)}><option value="">Choose severity</option>{allergySeverities.map((value) => <option key={value} value={value}>{value.replace(/^./, (first) => first.toUpperCase())}</option>)}</select></label>
        </PatientCommandForm>}
        {dialog.kind === "none" && <PatientCommandForm patient={patient} action="allergies.none" data={{ patient_asked: true }} label="Save no known allergies" disabled={!asked} {...form}>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" required checked={asked} onChange={(event) => setAsked(event.target.checked)} />I asked the patient or their carer, and they know of no allergies.</label>
        </PatientCommandForm>}
        {dialog.kind === "error" && <PatientCommandForm patient={patient} action="allergies.error" recordId={dialog.entry.id} label="Mark as error" {...form}>
          <p className="text-sm">{dialog.entry.kind === "none_known" ? "No known allergies" : dialog.entry.substance}. The entry stays in the record and is shown as an error.</p>
        </PatientCommandForm>}
      </div>
    </AdminModal>}
  </section>;
}

/**
 * The allergy list shown before prescribing, dispensing and giving medication. Unless no allergies are known, staff tick that
 * they have seen it. Render `banner` outside the form: its pop-up holds forms of its own.
 */
export function useAllergyCheck(patientId: number, mode: "off" | "show" | "confirm") {
  const { user } = useAuth();
  const allowed = !!user?.permissions?.includes("patients.allergies.view");
  const list = usePatientLoad("allergy-check-" + patientId, (signal) => getAllergies(patientId, signal), mode !== "off" && allowed);
  const [seen, setSeen] = useState("");
  const [open, setOpen] = useState(false);
  const data = list.data?.data;
  const close = () => { setOpen(false); list.reload(); };
  const banner = mode === "off" ? null : !allowed ? <p role="alert" className={"rounded-lg border p-4 text-sm " + tone.not_asked}>Your account cannot see allergy lists. Ask an administrator for access.</p> : <div>
    <PatientLoadState {...list} />
    {data && <AllergySummary list={data}>
      {data.status === "listed" && <p>EasyCare does not check prescriptions against this list. Compare them yourself.</p>}
      {mode === "confirm" && data.status !== "none_known" && <label className="flex items-start gap-2 font-medium"><input type="checkbox" className="mt-1" checked={seen === data.version} onChange={(event) => setSeen(event.target.checked ? data.version : "")} />
        {data.status === "listed" ? "I have seen this patient's allergies." : "I have seen that this patient has not been asked about allergies."}</label>}
      <button type="button" className="underline" onClick={() => setOpen(true)}>{user?.permissions?.includes("patients.allergies.record") ? "Update allergy list" : "View allergy history"}</button>
    </AllergySummary>}
    <AdminModal open={open} onClose={close} title="Allergies" size="lg"><div className="overflow-y-auto p-6"><AllergyRecords patientId={patientId} /></div></AdminModal>
  </div>;
  /** The value to send with the command. Throws until the current list has been confirmed. */
  const acknowledge = (): { allergies_seen?: string } => {
    if (mode !== "confirm") return {};
    if (!data) throw new Error("Wait for the allergy list to load, or try loading it again.");
    if (data.status === "none_known") return {};
    if (seen !== data.version) throw new Error("Check the allergy list and tick that you have seen it.");
    return { allergies_seen: data.version };
  };
  return { banner, acknowledge };
}
