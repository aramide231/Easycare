// ─── Shared styles ────────────────────────────────────────────────────────────

const INPUT =
  "w-full rounded border border-[#D4D4D4] bg-white px-2.5 py-2 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const LABEL =
  "mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#A5A5A5]";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  physicianName: string;
  processedOn: string;
  processedBy: string;
  patientSignature: string;
  totalFee: string;
  onPhysicianNameChange: (v: string) => void;
  onProcessedOnChange: (v: string) => void;
  onProcessedByChange: (v: string) => void;
  onPatientSignatureChange: (v: string) => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * PROCEDURE section — the final section of the Claims Processor form.
 *
 * Layout (from image):
 *
 *   Row 1 (3 cols):  PHYSICIAN'S NAME  |  PROCESSED ON (date)  |  PROCESSED BY
 *   Row 2 (2 cols):  PATIENT'S SIGNATURE  |  TOTAL FEE (read-only, right-aligned)
 *
 * TOTAL FEE is read-only and displayed as a formatted Naira value.
 * PROCESSED ON is a date input styled to match the rest of the form.
 * PATIENT'S SIGNATURE renders a "Sign Here" placeholder input.
 */
const ClaimsProcedureSection = ({
  physicianName,
  processedOn,
  processedBy,
  patientSignature,
  totalFee,
  onPhysicianNameChange,
  onProcessedOnChange,
  onProcessedByChange,
  onPatientSignatureChange,
}: Props) => {
  return (
    <div className="rounded-lg border border-[#D4D4D4] bg-white p-3">
      {/* ── Row 1: PHYSICIAN'S NAME | PROCESSED ON | PROCESSED BY ─────── */}
      <div className="mb-3 grid grid-cols-3 gap-3">
        {/* PHYSICIAN'S NAME */}
        <div>
          <p className={LABEL}>Physician's Name</p>
          <input
            type="text"
            value={physicianName}
            onChange={(e) => onPhysicianNameChange(e.target.value)}
            placeholder="Dr Adekunle Ayoyin"
            className={INPUT}
          />
        </div>

        {/* PROCESSED ON — date picker */}
        <div>
          <p className={LABEL}>Processed On</p>
          <input
            type="text"
            value={processedOn}
            onChange={(e) => onProcessedOnChange(e.target.value)}
            placeholder="DD/MM/YYYY | HH:MM"
            className={INPUT}
          />
        </div>

        {/* PROCESSED BY */}
        <div>
          <p className={LABEL}>Processed By</p>
          <input
            type="text"
            value={processedBy}
            onChange={(e) => onProcessedByChange(e.target.value)}
            placeholder="JOHN DOE"
            className={INPUT}
          />
        </div>
      </div>

      {/* ── Row 2: PATIENT'S SIGNATURE | TOTAL FEE ───────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        {/* PATIENT'S SIGNATURE */}
        <div>
          <p className={LABEL}>Patient's Signature</p>
          <input
            type="text"
            value={patientSignature}
            onChange={(e) => onPatientSignatureChange(e.target.value)}
            placeholder="Sign Here"
            className={INPUT}
          />
        </div>

        {/* TOTAL FEE — read-only, right-aligned value */}
        <div>
          <p className={LABEL}>Total Fee</p>
          <div className="flex h-[34px] w-full items-center rounded border border-[#D4D4D4] bg-gray-50 px-2.5 text-xs font-semibold text-gray-900">
            {totalFee}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClaimsProcedureSection;
