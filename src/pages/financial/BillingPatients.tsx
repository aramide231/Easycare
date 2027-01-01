import { useState } from "react";
import { billingVisits, findBillingPatients, type BillingPatient, type BillingVisit } from "@/api/financial";
import { patientId, patientName } from "@/api/patients";
import { hospitalTime } from "@/api/visits";
import { LoadState, control, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { FinancialPager } from "./FinancialRecords";

/** Finds a patient for billing. Only the name, hospital number and payer are ever loaded. */
export function BillingPatientPicker({ value, onChange }: { value: BillingPatient | null; onChange: (patient: BillingPatient | null) => void }) {
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState({ q: "", page: 1 });
  const results = useLoad("billing-patients:" + JSON.stringify(search), (signal) => findBillingPatients(search.q, search.page, signal), !value && !!search.q);
  if (value) return <div className="rounded-lg border p-4">
    <p className="font-medium">{patientName(value)} · {value.mrn}</p>
    <button type="button" className={secondary + " mt-3"} onClick={() => { onChange(null); setSearch({ q: "", page: 1 }); }}>Choose another patient</button>
  </div>;
  return <div className="space-y-3 rounded-lg border p-4">
    <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); setSearch({ q: term.trim(), page: 1 }); }}>
      <label className="min-w-0 flex-1 text-sm">Patient name or hospital number<input className={control} value={term} required minLength={2} maxLength={100} onChange={(event) => setTerm(event.target.value)} /></label>
      <button className={secondary} disabled={term.trim().length < 2}>Search patients</button>
    </form>
    {!!search.q && <LoadState {...results} />}
    {!!search.q && results.data && <>
      {!results.data.data.length && <p className="text-sm">No patient matches this name or number.</p>}
      {results.data.data.map((patient) => <button type="button" key={patient.id} onClick={() => onChange(patient)} className="block w-full rounded-lg border p-3 text-left text-sm hover:bg-violet-50">
        <strong>{patientName(patient)}</strong> · {patient.mrn}<span className="block text-gray-600">Payer: {patient.payer}</span></button>)}
      <FinancialPager data={results.data} onPage={(page) => setSearch((previous) => ({ ...previous, page }))} />
    </>}
  </div>;
}

/** The visit's number, dates and status are enough to bill it. */
export function BillingVisitPicker({ patient, value, onChange }: { patient: number; value: BillingVisit | null; onChange: (visit: BillingVisit | null) => void }) {
  const [page, setPage] = useState(1);
  const visits = useLoad(`billing-visits:${patient}:${page}`, (signal) => billingVisits(patient, page, signal), !value);
  const rows = visits.data?.data.filter((row) => row.patient_id === patient) ?? [];
  if (value) return <p className="text-sm">Visit #{value.id} · {hospitalTime(value.opened_at)} <button type="button" className="ml-2 text-[#573FD1] underline" onClick={() => onChange(null)}>Choose another visit</button></p>;
  return <div className="space-y-2"><LoadState {...visits} />{visits.data && <>
    <label className="block text-sm">Patient visit<select className={control} value="" onChange={(event) => onChange(rows.find((row) => row.id === patientId(event.target.value)) ?? null)}>
      <option value="">{rows.length ? "Choose a visit" : "No saved visits"}</option>
      {rows.map((row) => <option key={row.id} value={row.id}>#{row.id} · {hospitalTime(row.opened_at)} · {row.status.replace(/_/g, " ")}</option>)}
    </select></label>
    <FinancialPager data={visits.data} onPage={setPage} />
  </>}</div>;
}
