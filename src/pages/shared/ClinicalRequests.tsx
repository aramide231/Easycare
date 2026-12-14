import { useState } from "react";
import { Link } from "react-router-dom";
import { canReadClinical } from "@/api/clinical";
import type { PatientRecord } from "@/api/patients";
import { hospitalTime, listVisits } from "@/api/visits";
import { LoadState, Pager, PatientPicker, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import type { DiagnosticsModule } from "@/pages/diagnostics/saved/diagnosticWorkspace";

export default function ClinicalRequests({ role }: { role: "doctor" | "nurse" | DiagnosticsModule }) {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const canViewPrescriptions = (role === "doctor" || role === "nurse") && canReadClinical(permissions, "prescription");
  const canViewInvestigations = permissions.includes("patients.view") &&
    permissions.includes("encounters.view") && permissions.includes("investigations.view");
  const canViewStock = permissions.includes("stock.view");
  const canViewVisits = canViewPrescriptions || canViewInvestigations;
  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [page, setPage] = useState(1);
  const visits = useLoad(`clinical-requests:${patient?.id}:${page}`,
    (signal) => listVisits({ patient_id: patient!.id, page }, false, signal), canViewVisits && !!patient);

  return <section className="space-y-5 rounded-xl border bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold">Make Request</h1>
      {canViewStock && <Link className={secondary} to={`/${role}/requisition`}>Department requisitions</Link>}
    </div>
    {!canViewVisits ? <p className="text-sm text-slate-600">
      {canViewStock ? "Use department requisitions for stock requests." : "Your account needs clinical or stock access."}
    </p> : <>
      <PatientPicker value={patient} onChange={(record) => { setPatient(record); setPage(1); }} />
      <LoadState {...visits} />
      {visits.data && <>
        {!visits.data.data.length && <p className="text-sm text-slate-600">No saved visits for this patient.</p>}
        <ul className="divide-y">
          {visits.data.data.filter((visit) => visit.patient_id === patient?.id).map((visit) => <li key={visit.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <span>Visit #{visit.id} · {hospitalTime(visit.opened_at)} · {visit.status.replace(/_/g, " ")}</span>
            <div className="flex flex-wrap gap-3">
              {canViewPrescriptions && <Link className={secondary} to={`/visits/${visit.id}/clinical?kind=prescription`}>Prescriptions</Link>}
              {canViewInvestigations && <Link className={secondary} to={`/visits/${visit.id}/investigations`}>Investigations</Link>}
            </div>
          </li>)}
        </ul>
        <Pager meta={visits.data.meta} onPage={setPage} />
      </>}
    </>}
  </section>;
}
