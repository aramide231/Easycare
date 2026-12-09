import UploadedDocumentsSection from "./UploadedDocumentsSection";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  patientName: string;
  patientId: string;
  phoneNumber?: string;
  /** Visual variant of the upload/list section. */
  variant?: "doctor" | "nurse";
  /** Heading above the section. Defaults to "Upload File". */
  title?: string;
  /** Show the small "Step 1" label above the heading (profile stepper). */
  showStepLabel?: boolean;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Reusable "Attached Documents" tab content, extracted from the nurse /
 * frontdesk patient profile (step 3). Wraps the shared
 * UploadedDocumentsSection with the tab heading so any module's profile
 * (nurse/frontdesk, finance, ...) renders the same document tab.
 *
 * Usage:
 *   <AttachedDocumentsTab
 *     patientName={patient.displayName}
 *     patientId={patient.patientId}
 *     phoneNumber={patient.personal.phoneNumber}
 *     variant="nurse"
 *     showStepLabel
 *   />
 */
const AttachedDocumentsTab = ({
  patientName,
  patientId,
  phoneNumber,
  variant,
  title = "Upload File",
  showStepLabel = false,
}: Props) => {
  return (
    <div className="flex w-full min-w-0 flex-1 flex-col">
      {showStepLabel && (
        <h2 className="shrink-0 text-xs text-gray-400">Step 1</h2>
      )}
      <h3 className="mb-4 shrink-0 text-sm font-semibold text-gray-800">
        {title}
      </h3>
      <UploadedDocumentsSection
        patientName={patientName}
        patientId={patientId}
        phoneNumber={phoneNumber}
        variant={variant}
      />
    </div>
  );
};

export default AttachedDocumentsTab;
