import type { DashboardPatient } from "../data/types";
import DashboardCalendar from "./DashboardCalendar";
import PatientProfileCard from "./PatientProfileCard";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  selectedPatient: DashboardPatient | null;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Right-hand sidebar of the admin dashboard:
 * 1. Calendar (always visible)
 * 2. PatientProfileCard when a patient is selected, empty-state otherwise
 */
const DashboardSidebar = ({ selectedPatient }: Props) => {
  return (
    <aside className="flex w-full flex-col gap-4">
      {/* Calendar */}
      <DashboardCalendar />

      {/* Patient card or empty-state */}
      {selectedPatient ? (
        <PatientProfileCard patient={selectedPatient} />
      ) : (
        <div className="flex min-h-[14rem] flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-4 py-8 text-center shadow-sm">
          <p className="text-sm font-medium text-gray-800">
            No patient selected
          </p>
          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            Click a patient row to view their profile and details here.
          </p>
        </div>
      )}
    </aside>
  );
};

export default DashboardSidebar;
