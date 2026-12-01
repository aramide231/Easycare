import { useState } from "react";
import { ChevronUp } from "lucide-react";
import type { PatientProfileData } from "../data/patientProfileTypes";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  patient: PatientProfileData;
};

// ─── Collapsible section ──────────────────────────────────────────────────────

type SectionProps = {
  title: string;
  children: React.ReactNode;
};

function CollapsibleSection({ title, children }: SectionProps) {
  const [open, setOpen] = useState(true);

  return (
    <div className="border-t border-gray-200 px-4 py-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
          {title}
        </span>
        <ChevronUp
          size={16}
          className={`shrink-0 text-gray-500 transition-transform duration-200 ${
            open ? "rotate-0" : "rotate-180"
          }`}
        />
      </button>

      {open && <div className="mt-3 space-y-1.5">{children}</div>}
    </div>
  );
}

// ─── Detail row ───────────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: string | number }) {
  return (
    <p className="text-xs text-gray-700">
      {label} : <span className="text-gray-900">{value}</span>
    </p>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

const PatientBiodataCard = ({ patient }: Props) => {
  const { personal, insurance } = patient;

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[15px] border border-[#D4D4D4] bg-white">
      {/* ── Avatar header — light purple bg ────────────────────────── */}
      <div className="flex items-center gap-3 bg-[#EEECFA] px-4 py-4">
        {/* Avatar circle */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#573FD1]/20">
          <span className="text-base font-bold text-[#573FD1]">
            {patient.displayName.charAt(0)}
          </span>
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-gray-900">
            {patient.displayName}
          </h3>
          <p className="text-xs text-gray-500">ID: {patient.patientId}</p>
        </div>
      </div>

      {/* ── Personal Details ────────────────────────────────────────── */}
      <CollapsibleSection title="Personal Details">
        <DetailRow label="Last Name"      value={personal.lastName}      />
        <DetailRow label="First Name"     value={personal.firstName}     />
        <DetailRow label="Middle Name"    value={personal.middleName}    />
        <DetailRow label="Phone NO"       value={personal.phoneNumber}   />
        <DetailRow label="Email"          value={personal.email}         />
        <DetailRow label="Gender"         value={personal.gender}        />
        <DetailRow label="Age"            value={personal.age}           />
        <DetailRow label="Marital Status" value={personal.maritalStatus} />
        <DetailRow label="Address"        value={personal.address}       />
      </CollapsibleSection>

      {/* ── Insurance Details ───────────────────────────────────────── */}
      <CollapsibleSection title="Insurance Details">
        <DetailRow label="Insurance Type"          value={insurance.insuranceType}         />
        <DetailRow label="Insurance Group No"       value={insurance.insuranceGroupNo}      />
        <DetailRow label="Employer Name"            value={insurance.employerName}          />
        <DetailRow label="Eligibility"              value={insurance.eligibility}           />
        <DetailRow label="Insurance Provider Name"  value={insurance.insuranceProviderName} />
        <DetailRow label="MEDICATION Guide"         value={insurance.medicationGuide}       />
        <DetailRow label="Policy No"                value={insurance.policyNo}              />
        <DetailRow label="Patient Type"             value={insurance.patientType}           />
      </CollapsibleSection>

      {/* ── Flag Patient ────────────────────────────────────────────── */}
      <div className="px-4 pb-4 pt-3">
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border border-[#FA7401] px-4 py-1.5 text-xs font-medium text-[#FA7401] transition hover:bg-orange-50"
        >
          {/* Orange circle with F icon */}
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FA7401] text-[10px] font-bold text-white">
            F
          </span>
          <span>{patient.flagCount} Flag Patient</span>
        </button>
      </div>
    </div>
  );
};

export default PatientBiodataCard;
