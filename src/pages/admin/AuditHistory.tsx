import { useEffect, useState, type FormEvent } from "react";
import { auditActions, listAuditEvents, type AuditEvent, type AuditFilters, type AuditPage } from "@/api/audit";
import { useAuth } from "@/context/AuthContext";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import { AdminModal, Badge, DetailList, EmptyState, ModalBody, ModalFooter, Notice, PageFooter, PageHeader, TableSkeleton, adminCard, adminControl as control, adminPrimary, adminRowAction, adminSecondary as button, adminTh, type Tone } from "@/components/admin/adminUi";

const blank: AuditFilters = { action: "", outcome: "", channel: "", actor_id: "", subject_type: "", subject_id: "", from: "", to: "" };
const labels: Record<string, string> = {
  record_id: "Related record ID",
  category_id: "Patient category ID", contact_count: "Emergency contacts", contacts_changed: "Emergency contacts changed",
  duplicates_acknowledged: "Possible duplicates reviewed", contacts: "Emergency contacts", sex: "Sex", date_of_birth: "Date of birth",
  dob_estimated: "Estimated birth date", phone: "Phone", marital_status: "Marital status", religion: "Religion",
  occupation: "Occupation", state_of_origin: "State of origin", address: "Address",
  byte_size: "Size (bytes)", mime_type: "File type", checked: "Files checked", missing: "Missing files", corrupt: "Changed files", orphaned: "Files without records",
  changed_fields: "Fields changed", previous_role_codes: "Previous roles", role_codes: "Roles",
  previous_department_id: "Previous department ID", department_id: "Department ID",
  previous_is_active: "Previously active", is_active: "Active", version: "Record version",
  sessions_revoked: "Sessions revoked", permission_code: "Permission", changed: "Grant changed",
  first_name: "First name", last_name: "Last name", middle_name: "Middle name", email: "Email", staff_code: "Staff code",
};
const outcomes = { succeeded: "Succeeded", denied: "Denied", failed: "Failed" };
const subjects: Record<AuditEvent["subject_type"], string> = {
  staff: "Staff account", role: "Role", patient: "Patient", appointment: "Appointment", encounter: "Visit",
  clinical: "Clinical record", admission: "Admission", ward: "Ward", bed: "Bed", file: "File", audit: "Audit history", care_program: "Care program", care_form: "Care form", investigation_test: "Investigation test", investigation_order: "Investigation request", investigation_result: "Investigation result",
};
const outcomeTone: Record<AuditEvent["outcome"], Tone> = { succeeded: "green", denied: "amber", failed: "red" };
const label = "block text-sm font-medium text-gray-700";
const when = (value: string) => new Date(value).toLocaleString("en-GB", { timeZone: "UTC", dateStyle: "medium", timeStyle: "medium" });
const source = (event: AuditEvent) => event.channel === "console" ? "Server console" : "Web app";
const record = (event: AuditEvent) => (subjects[event.subject_type] || event.subject_type) + (event.subject_id !== null ? " #" + event.subject_id : "");
function summaryValue(value: AuditEvent["safe_summary"][string]): string {
  if (Array.isArray(value)) return value.map((item) => labels[item] || item).join(", ") || "None";
  if (value === null) return "None";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export default function AuditHistory() {
  const { user } = useAuth();
  const canRead = user?.permissions?.includes("audit.view") ?? false;
  const [draft, setDraft] = useState<AuditFilters>(blank);
  const [query, setQuery] = useState<{ filters: AuditFilters; page: number; throughId?: number }>({ filters: blank, page: 1 });
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<AuditPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);
  const [selected, setSelected] = useState<AuditEvent | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setError(""); setLoading(true);
    if (!canRead) { setResult(null); setLoading(false); return; }
    listAuditEvents(query.filters, query.page, query.throughId, controller.signal).then((response) => {
      if (active) setResult(response);
    }).catch((cause: unknown) => {
      if (active) { setResult(null); setError(cause instanceof Error ? cause.message : "Unable to load audit history."); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [query, revision, canRead, user?.id]);

  useEffect(() => { setResult(null); setSelected(null); }, [user?.id]);

  const field = (key: keyof AuditFilters, value: string) => setDraft((old) => ({ ...old, [key]: value, ...(key === "subject_type" && !value ? { subject_id: "" } : {}) }));
  const search = (event: FormEvent) => { event.preventDefault(); setQuery({ filters: { ...draft }, page: 1 }); };
  const reset = () => { setDraft(blank); setQuery({ filters: blank, page: 1 }); };
  const refresh = () => { setQuery((old) => ({ filters: old.filters, page: 1 })); setRevision((value) => value + 1); };
  const page = (number: number) => { if (result) setQuery((old) => ({ ...old, page: number, throughId: result.through_id })); };

  const actor = (event: AuditEvent) => event.actor_id === null ? event.channel === "console" ? "Server console" : "Not signed in"
    : event.actor_id === user?.id ? "You" : "Staff #" + event.actor_id;
  const filtered = Object.values(query.filters).some(Boolean);
  const hiddenFilters = [query.filters.channel, query.filters.actor_id, query.filters.subject_type, query.filters.subject_id].filter(Boolean).length;

  if (!canRead) return <p role="alert">Your account does not have permission to review audit history.</p>;
  return <section aria-labelledby="audit-title">
    <PageHeader id="audit-title" title="Audit History" description="Who did what, newest first: sign-ins, staff, patient, visit, ward and file activity. Times are in UTC.">
      <button type="button" className={button} disabled={loading} onClick={refresh}><RefreshCw className={"h-4 w-4" + (loading ? " animate-spin" : "")} aria-hidden />Refresh</button>
    </PageHeader>
    <div className={adminCard}>
      <form onSubmit={search} className="border-b border-gray-200 p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className={label}>Action<select aria-label="Action" className={control} value={draft.action} onChange={(event) => field("action", event.target.value)}>
            <option value="">All actions</option>{Object.entries(auditActions).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>
          <label className={label}>Outcome<select aria-label="Outcome" className={control} value={draft.outcome} onChange={(event) => field("outcome", event.target.value)}>
            <option value="">All outcomes</option>{Object.entries(outcomes).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>
          <label className={label}>From date<input className={control} type="date" value={draft.from} max={draft.to || undefined} onChange={(event) => field("from", event.target.value)} /></label>
          <label className={label}>To date<input className={control} type="date" value={draft.to} min={draft.from || undefined} onChange={(event) => field("to", event.target.value)} /></label>
          {more && <>
            <label className={label}>Source<select aria-label="Source" className={control} value={draft.channel} onChange={(event) => field("channel", event.target.value)}>
              <option value="">All sources</option><option value="http">Web app</option><option value="console">Server console</option></select></label>
            <label className={label}>Staff ID number<input className={control} inputMode="numeric" pattern="[1-9][0-9]*" title="Numbers only" value={draft.actor_id} onChange={(event) => field("actor_id", event.target.value)} /></label>
            <label className={label}>Record type<select aria-label="Record type" className={control} value={draft.subject_type} onChange={(event) => field("subject_type", event.target.value)}>
              <option value="">All record types</option>{Object.entries(subjects).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>
            <label className={label}>Record ID number<input className={control} inputMode="numeric" pattern="[1-9][0-9]*" title="Numbers only" placeholder={draft.subject_type ? "" : "Choose a record type first"} disabled={!draft.subject_type} value={draft.subject_id} onChange={(event) => field("subject_id", event.target.value)} /></label>
          </>}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className={adminPrimary} disabled={loading}>Apply filters</button>
          <button type="button" className={button} aria-expanded={more} onClick={() => setMore(!more)}><SlidersHorizontal className="h-4 w-4" aria-hidden />{more ? "Fewer filters" : "More filters"}{!more && hiddenFilters > 0 && " (" + hiddenFilters + ")"}</button>
          {(filtered || Object.values(draft).some(Boolean)) && <button className={button} type="button" disabled={loading} onClick={reset}>Clear</button>}
        </div>
      </form>
      {error && <div className="p-4"><Notice tone="error"><p>{error}</p><button type="button" className="mt-2 font-medium underline" onClick={refresh}>Try again</button></Notice></div>}
      {loading && !result && <TableSkeleton label="Loading audit history..." />}
      {result && <div aria-busy={loading} className={loading ? "opacity-60" : ""}>
        {result.data.length === 0 ? <EmptyState title="No activity found">{filtered ? "No audit events match these filters." : "Activity appears here as staff use the system."}</EmptyState> :
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">Staff and security audit events, newest first</caption>
            <thead className="border-b border-gray-200 bg-gray-50"><tr>{["Time (UTC)", "Action", "Done by", "Record", "Outcome", "Details"].map((heading) => <th scope="col" key={heading} className={adminTh}>{heading}</th>)}</tr></thead>
            <tbody className="divide-y divide-gray-100">{result.data.map((event) => <tr key={event.id} className="hover:bg-gray-50">
              <td className="whitespace-nowrap px-5 py-3 text-gray-700"><time dateTime={event.occurred_at}>{when(event.occurred_at)}</time></td>
              <td className="px-5 py-3 font-medium text-gray-900">{auditActions[event.action] || event.action}</td>
              <td className="whitespace-nowrap px-5 py-3 text-gray-700">{actor(event)}</td>
              <td className="whitespace-nowrap px-5 py-3 text-gray-700">{record(event)}</td>
              <td className="px-5 py-3"><Badge tone={outcomeTone[event.outcome]}>{outcomes[event.outcome]}</Badge></td>
              <td className="px-5 py-3"><button type="button" className={adminRowAction} aria-label={"View event " + event.id} onClick={() => setSelected(event)}>View</button></td>
            </tr>)}</tbody>
          </table></div>}
        <PageFooter label="Audit history pages" summary={result.meta.total + " event" + (result.meta.total === 1 ? "" : "s")} page={result.meta.current_page} lastPage={result.meta.last_page} disabled={loading} onPage={page} />
      </div>}
    </div>
    {selected && <AdminModal open onClose={() => setSelected(null)} title={auditActions[selected.action] || selected.action} description={"Event #" + selected.id}>
      <ModalBody>
        <DetailList items={[
          { label: "Time (UTC)", value: when(selected.occurred_at) },
          { label: "Outcome", value: <Badge tone={outcomeTone[selected.outcome]}>{outcomes[selected.outcome]}</Badge> },
          { label: "Done by", value: actor(selected) },
          { label: "Source", value: source(selected) },
          { label: "Record", value: record(selected) },
        ]} />
        <div>
          <h3 className="text-sm font-semibold text-gray-900">What was recorded</h3>
          {Object.keys(selected.safe_summary).length > 0
            ? <DetailList items={Object.entries(selected.safe_summary).map(([key, value]) => ({ label: labels[key] || key.replace(/_/g, " "), value: summaryValue(value) }))} />
            : <p className="mt-2 text-sm text-gray-500">No additional details.</p>}
        </div>
      </ModalBody>
      <ModalFooter><button type="button" className={button} onClick={() => setSelected(null)}>Close</button></ModalFooter>
    </AdminModal>}
  </section>;
}
