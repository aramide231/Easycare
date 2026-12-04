import { useState } from "react";
import DashboardSummarySection from "./components/DashboardSummarySection";
import PatientLogsTable from "./components/PatientLogsTable";
import DashboardSidebar from "./components/DashboardSidebar";
import { buildAdminDashboardPatients } from "./data/mockPatients";
import type { DashboardPatient } from "./data/types";

// ─── Static metrics (swap for real API calls when backend is wired up) ────────

const PATIENTS = buildAdminDashboardPatients();
const VISITATION_COUNT = 100;
const STAFF_COUNT = 20;
const NOTIFICATION_COUNT = 10;

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Administrative module dashboard page.
 *
 * Layout (matches design screenshot):
 *   ┌──────────────────────────────────────┬──────────────┐
 *   │  Greeting                            │   Calendar   │
 *   │  Three summary cards                 │              │
 *   │  Patient Logs table                  │  Profile card│
 *   │                                      │  (on select) │
 *   └──────────────────────────────────────┴──────────────┘
 */
const AdminDashboardPage = () => {
  const [selectedPatient, setSelectedPatient] =
    useState<DashboardPatient | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(
    null,
  );

  const handleSelectPatient = (patient: DashboardPatient) => {
    setSelectedPatient(patient);
    setSelectedPatientId(patient.id);
  };

  return (
    <div className="flex flex-col gap-6 xl:flex-row">
      {/* ── Main column ─────────────────────────────────────────────────── */}
      <div className="min-w-0 flex-1">
        <DashboardSummarySection
          visitationCount={VISITATION_COUNT}
          staffCount={STAFF_COUNT}
          notificationCount={NOTIFICATION_COUNT}
        />

        <PatientLogsTable
          patients={PATIENTS}
          selectedPatientId={selectedPatientId}
          onSelectPatient={handleSelectPatient}
        />
      </div>

      {/* ── Right sidebar ───────────────────────────────────────────────── */}
      <div className="w-full shrink-0 xl:w-[17.5rem]">
        <DashboardSidebar selectedPatient={selectedPatient} />
      </div>
    </div>
  );
};

export default AdminDashboardPage;
