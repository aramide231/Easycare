import { useState } from "react";
import { useLocation } from "react-router-dom";
import type { RecentPayment } from "@finance/pages/dashboard/data/mockRecentPayments";
import {
  MOCK_PATIENT_PROFILE,
  fromPayment,
  type PatientProfileData,
} from "./data/patientProfileTypes";
import PatientBiodataCard from "./components/PatientBiodataCard";
import ProfileTabs, { type ProfileTab } from "./components/ProfileTabs";
import FinancialInformationPanel from "./components/financial/FinancialInformationPanel";
import AttachedDocumentsTab from "@/components/patient/AttachedDocumentsTab";

// ─── Placeholder panels for non-financial tabs ────────────────────────────────

const ComingSoonPanel = ({ label }: { label: string }) => (
  <div className="flex h-48 items-center justify-center rounded-xl border border-[#D4D4D4] bg-white text-sm text-gray-400">
    {label} coming soon
  </div>
);

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Finance Patient Profile page — navigated to from FinancePatientCard's
 * "View Patient's Profile" button which passes `state: { payment }`.
 *
 * The router state carries the full RecentPayment object. It is converted to
 * PatientProfileData via fromPayment() so the biodata card is always populated
 * with the actual clicked patient's data. When navigated to directly (e.g. a
 * browser refresh clears router state), the mock profile is shown as fallback.
 */
const PatientProfile = () => {
  const location = useLocation();

  // Derive the profile data from router state, or fall back to mock
  const payment = location.state?.payment as RecentPayment | undefined;
  const patient: PatientProfileData = payment
    ? fromPayment(payment)
    : MOCK_PATIENT_PROFILE;

  const [activeTab, setActiveTab] = useState<ProfileTab>("financial");

  return (
    <div className="border border-200 rounded-xl p-4 flex gap-16">
      {/* ── Left: patient biodata card ──────────────────────────────── */}
      <div className="w-[250px] shrink-0">
        <PatientBiodataCard patient={patient} />
      </div>

      {/* ── Right: tabs + content ───────────────────────────────────── */}
      <div className="min-w-0 flex-1">
        {/* Tabs row */}
        <div className="mb-6">
          <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Tab content */}
        {activeTab === "health" && (
          <ComingSoonPanel label="Health Information" />
        )}

        {activeTab === "financial" && (
          <FinancialInformationPanel
            patientName={patient.displayName}
            patientId={patient.patientId}
          />
        )}

        {activeTab === "documents" && (
          <AttachedDocumentsTab
            patientName={patient.displayName}
            patientId={patient.patientId}
            phoneNumber={patient.personal.phoneNumber}
            title="Attached Documents"
          />
        )}
      </div>
    </div>
  );
};

export default PatientProfile;
