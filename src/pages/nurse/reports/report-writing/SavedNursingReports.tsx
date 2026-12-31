import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { canReadClinical, canWriteClinical, clinicalCommand, clinicalOptions, listClinical, type ClinicalInput, type Payload } from "@/api/clinical";
import { patientId, type PatientRecord } from "@/api/patients";
import { getVisit, hospitalTime, listVisits, type Visit } from "@/api/visits";
import { CommandState, LoadState, Pager, PatientPicker, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { ReportWritingScreen } from "../../patient-profile/nurse-categories/ReportWriting";

const picker = "mt-1 block h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-[#71349a] focus:outline-none";
const recordPath = (visitId: number, id: number) => "/visits/" + visitId + "/clinical?kind=entry&record=" + id;

function VisitReports({ visit, readOnly }: { visit: Visit; readOnly: boolean }) {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [shift, setShift] = useState("");
  const [category, setCategory] = useState("");
  const [report, setReport] = useState("");
  const [savedId, setSavedId] = useState<number | null>(null);
  const options = useLoad("nursing-report-fields", (signal) => clinicalOptions("entry", signal), !readOnly);
  const records = useLoad("nursing-reports-" + visit.id + ":" + page,
    (signal) => listClinical(visit.id, visit.patient_id, "entry", { section: "nursing_report", status: readOnly ? "signed" : "", page }, signal));
  const shifts = options.data?.data.nursing_report_fields?.shift?.options;
  const categories = options.data?.data.nursing_report_fields?.treatment_category?.options;
  const active = visit.status === "open" || visit.status === "in_progress";
  const canWrite = !!user?.id && canWriteClinical(user.permissions, "entry", "nursing_report") && active;
  const command = useCommand((input: ClinicalInput, key) =>
    clinicalCommand(visit.id, visit.patient_id, "entry", "store", null, input, key, user!.id!), ({ data }) => {
    setSavedId(data.id); setReport(""); setShift(""); setPage(1); records.reload();
  });
  const rows = records.data?.data.filter(({ status }) => status === "signed").map((record) => {
    const fields = record.payload.fields as Payload | undefined;
    return { id: record.id, createdAtMs: Date.parse(record.recorded_at), dateTime: hospitalTime(record.recorded_at),
      report: record.payload.content, shift: fields?.shift, ward: fields?.ward ?? "Not assigned",
      patientType: fields?.patient_status, enteredBy: record.author_name ?? "Staff #" + record.authored_by };
  }) ?? [];

  function save() {
    void command.submit(() => ({ encounter_version: visit.version, kind: "entry",
      payload: { section: "nursing_report", content: report.trim(), fields: { shift, treatment_category: category } } }));
  }

  return <div className="space-y-4">
    <LoadState {...records} />
    {!readOnly && <><LoadState {...options} />
    {options.data && (!shifts?.length || !categories?.length) && <p role="alert">Nursing reports are not available on this server.</p>}
    {!active && <p role="status">This visit is read-only.</p>}
    {savedId && <p role="status">Draft saved. <Link className="text-[#71349a] underline" to={recordPath(visit.id, savedId)}>Open draft to review and sign</Link></p>}
    <CommandState command={command} reload={() => window.location.reload()} />
    <fieldset disabled={command.locked || !canWrite || !categories?.length || !shifts?.length} className="min-w-0 space-y-4">
      <label className="block text-xs font-medium text-gray-700">Treatment Category<select className={picker} value={category} onChange={(event) => setCategory(event.target.value)}>
        <option value="">Select a category</option>{categories?.map((label) => <option key={label}>{label}</option>)}
      </select></label>
      <ReportWritingScreen report={report} shift={shift} ward="Recorded on save" rows={rows}
        shiftOptions={shifts} submitLabel="Save draft" onReportChange={setReport} onShiftChange={setShift}
        onSubmit={() => { if (categories?.includes(category) && shifts?.includes(shift)) save(); }} />
      {!category && report.trim() && <p className="text-xs text-gray-600">Select a treatment category.</p>}
    </fieldset>
    {command.uncertain && !command.blocked && <button type="button" disabled={command.busy} className={secondary} onClick={save}>Retry same submission</button>}</>}
    {records.data && <>
      {readOnly && !records.data.data.length && <p>No signed nursing reports for this visit.</p>}
      <ul className="space-y-2 text-sm" aria-label="Review nursing reports">
        {records.data.data.map((record) => <li key={record.id}><Link className="text-[#71349a] underline" to={recordPath(visit.id, record.id)}>
          Report #{record.id} · {hospitalTime(record.recorded_at)} · {record.status} · {String((record.payload.fields as Payload | undefined)?.treatment_category ?? "")}
        </Link></li>)}
      </ul>
      <Pager meta={records.data.meta} onPage={setPage} />
    </>}
  </div>;
}

function SelectedVisitReports({ visitId, readOnly }: { visitId: number; readOnly: boolean }) {
  const visit = useLoad("nursing-report-visit:" + visitId, (signal) => getVisit(visitId, signal));

  return <>
    <LoadState {...visit} />
    {visit.data && <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-semibold">{visit.data.data.patient.first_name} {visit.data.data.patient.last_name} · Visit #{visitId}</h1>
        <Link className="text-sm text-[#71349a] underline" to={"/visits/" + visitId}>Back to visit</Link>
      </div>
      <VisitReports key={visitId + ":" + visit.data.data.version} visit={visit.data.data} readOnly={readOnly} />
    </>}
  </>;
}

function PatientReportPicker({ readOnly }: { readOnly: boolean }) {
  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [visitId, setVisitId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const visits = useLoad("nursing-patient-visits-" + patient?.id + ":" + page,
    (signal) => listVisits({ patient_id: patient!.id, page }, false, signal), !!patient);
  const visit = visits.data?.data.find((row) => row.id === visitId && row.patient_id === patient?.id);

  return <>
    <PatientPicker value={patient} onChange={(value) => { setPatient(value); setVisitId(null); setPage(1); }} />
    {patient && <><LoadState {...visits} />
      <label className="block text-xs font-medium text-gray-700">Visit<select className={picker} value={visitId ?? ""} onChange={(event) => setVisitId(patientId(event.target.value))}>
        <option value="">{visits.data?.data.length === 0 ? "No saved visits" : "Select a visit"}</option>
        {visits.data?.data.filter((row) => row.patient_id === patient.id).map((row) => <option key={row.id} value={row.id}>#{row.id} · {hospitalTime(row.opened_at)} · {row.status.replace(/_/g, " ")}</option>)}
      </select></label>
      {visits.data && <Pager meta={visits.data.meta} onPage={(value) => { setVisitId(null); setPage(value); }} />}
    </>}
    {visit && <VisitReports key={visit.id + ":" + visit.version} visit={visit} readOnly={readOnly} />}
  </>;
}

export default function SavedNursingReports({ readOnly = false }: { readOnly?: boolean }) {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const visitId = patientId(params.get("visit"));
  if (!canReadClinical(user?.permissions, "entry")) return <p role="alert">Your account needs access to clinical records.</p>;
  if (params.has("visit") && visitId === null) return <p role="alert">Choose a saved visit.</p>;

  return <div className="mx-auto w-full max-w-5xl space-y-4 rounded-lg border border-gray-200 bg-white p-4 sm:p-6">
    {readOnly && <h1 className="text-xl font-semibold">Report Writing Logs</h1>}
    {visitId === null ? <PatientReportPicker readOnly={readOnly} /> : <SelectedVisitReports key={visitId} visitId={visitId} readOnly={readOnly} />}
  </div>;
}
