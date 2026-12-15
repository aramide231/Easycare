import { useState } from "react";
import { Printer } from "lucide-react";
import {
  SEED_CONSULTATION_ROWS,
  SEED_INVESTIGATION_ROWS,
  SEED_MEDICATION_ROWS,
  type ClaimsConsultationRow,
  type ClaimsInvestigationRow,
  type ClaimsMedicationRow as MedRowData,
} from "./data/mockClaimsProcessorFormData";
import ClaimsSectionHeader from "./components/ClaimsSectionHeader";
import ClaimsSimpleRow from "./components/ClaimsSimpleRow";
import ClaimsMedicationRow from "./components/ClaimsMedicationRow";
import ClaimsProcedureSection from "./components/ClaimsProcedureSection";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTotalFee(rows: MedRowData[]): string {
  // Total = sum of (qty × pricePerDay) across medication rows
  const total = rows.reduce((sum, r) => {
    const qty = Number(r.qty) || 0;
    const ppd = Number(r.pricePerDay) || 0;
    return sum + qty * ppd;
  }, 0);
  // Fall back to design value when rows haven't been edited yet
  const display = total > 0 ? total : 42000;
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(display)}`;
}

// ─── Shared text-area / input styles ─────────────────────────────────────────

const TEXTAREA =
  "w-full rounded border border-[#D4D4D4] bg-white px-3 py-2.5 text-xs text-gray-800 placeholder:text-gray-400 resize-none focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const INPUT =
  "w-full rounded border border-[#D4D4D4] bg-white px-2.5 py-2 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const FIELD_LABEL =
  "mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#A5A5A5]";

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Step 2 — Claims Processor
 *
 * Full layout (top → bottom):
 *   Step label + heading
 *   PRESENTING COMPLAINTS  (tall textarea)
 *   CLINICAL DIAGNOSIS     (single-line input)
 *   CONSULTATION section   (purple badge header + N simple rows)
 *   INVESTIGATIONS section (purple badge header + N simple rows)
 *   MEDICATION section     (purple badge header + N medication rows)
 *   PROCEDURE section      (purple badge header + physician/signature/fee grid)
 *   Footer                 (Print outline btn  |  Confirm purple btn)
 */
const ClaimsProcessorView = () => {
  // ── Free-text fields ────────────────────────────────────────────────────────
  const [complaint, setComplaint] = useState(
    "The patient came in about 3 days ago reporting increasing difficulty breathing at rest, which has been associated with a productive cough and intermittent fever. They report that the existing had been gradually increasing over the past few days, leading to a feeling of pressure and tightness. The patient is seeking advice on potential causes and appropriate treatment options.",
  );
  const [diagnosis, setDiagnosis] = useState("1 CHICKEN POX BIO SPEDS");

  // ── Section row state ───────────────────────────────────────────────────────
  const [consultRows, setConsultRows] = useState<ClaimsConsultationRow[]>(
    SEED_CONSULTATION_ROWS,
  );
  const [investigationRows, setInvestigationRows] = useState<
    ClaimsInvestigationRow[]
  >(SEED_INVESTIGATION_ROWS);
  const [medicationRows, setMedicationRows] =
    useState<MedRowData[]>(SEED_MEDICATION_ROWS);

  // ── Procedure fields ────────────────────────────────────────────────────────
  const [physicianName, setPhysicianName] = useState("Dr Adekunle Ayoyin");
  const [processedOn, setProcessedOn] = useState("03/04/YYY | HH:MM");
  const [processedBy, setProcessedBy] = useState("JOHN DOE");
  const [patientSignature, setPatientSignature] = useState("");

  // ── Row updaters ────────────────────────────────────────────────────────────
  const updateConsultRow = (idx: number, updated: ClaimsConsultationRow) =>
    setConsultRows((prev) => prev.map((r, i) => (i === idx ? updated : r)));

  const updateInvestigationRow = (
    idx: number,
    updated: ClaimsInvestigationRow,
  ) =>
    setInvestigationRows((prev) =>
      prev.map((r, i) => (i === idx ? updated : r)),
    );

  const updateMedicationRow = (idx: number, updated: MedRowData) =>
    setMedicationRows((prev) => prev.map((r, i) => (i === idx ? updated : r)));

  return (
    <div>
      {/* ── Step label + heading ───────────────────────────────────────── */}
      <p className="mb-1 text-xs font-medium text-gray-500">Step 2</p>
      <h3 className="mb-4 text-sm font-semibold text-gray-900">
        Fill Category Form
      </h3>

      {/* ── PRESENTING COMPLAINTS ─────────────────────────────────────── */}
      <div className="mb-4">
        <p className={FIELD_LABEL}>Presenting Complaints</p>
        <textarea
          rows={5}
          value={complaint}
          onChange={(e) => setComplaint(e.target.value)}
          className={TEXTAREA}
        />
      </div>

      {/* ── CLINICAL DIAGNOSIS ────────────────────────────────────────── */}
      <div className="mb-6">
        <p className={FIELD_LABEL}>Clinical Diagnosis</p>
        <input
          type="text"
          value={diagnosis}
          onChange={(e) => setDiagnosis(e.target.value)}
          className={INPUT}
        />
      </div>

      {/* ── CONSULTATION section ──────────────────────────────────────── */}
      <div className="mb-6">
        <ClaimsSectionHeader label="Consultation" />
        {consultRows.map((row, idx) => (
          <ClaimsSimpleRow
            key={row.id}
            row={row}
            onChange={(updated) => updateConsultRow(idx, updated)}
          />
        ))}
      </div>

      {/* ── INVESTIGATIONS section ────────────────────────────────────── */}
      <div className="mb-6">
        <ClaimsSectionHeader label="Investigations" />
        {investigationRows.map((row, idx) => (
          <ClaimsSimpleRow
            key={row.id}
            row={row}
            onChange={(updated) => updateInvestigationRow(idx, updated)}
          />
        ))}
      </div>

      {/* ── MEDICATION section ────────────────────────────────────────── */}
      <div className="mb-6">
        <ClaimsSectionHeader label="Medication" />
        {medicationRows.map((row, idx) => (
          <ClaimsMedicationRow
            key={row.id}
            row={row}
            onChange={(updated) => updateMedicationRow(idx, updated)}
          />
        ))}
      </div>

      {/* ── PROCEDURE section ─────────────────────────────────────────── */}
      <div className="mb-6">
        <ClaimsSectionHeader label="Procedure" />
        <ClaimsProcedureSection
          physicianName={physicianName}
          processedOn={processedOn}
          processedBy={processedBy}
          patientSignature={patientSignature}
          totalFee={formatTotalFee(medicationRows)}
          onPhysicianNameChange={setPhysicianName}
          onProcessedOnChange={setProcessedOn}
          onProcessedByChange={setProcessedBy}
          onPatientSignatureChange={setPatientSignature}
        />
      </div>

      {/* ── Footer: Print | Confirm ───────────────────────────────────── */}
      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          className="rounded-lg border border-[#D4D4D4] bg-white px-8 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 inline-flex items-center gap-2"
        >
          <Printer size={15} />
          Print
        </button>

        <button
          type="button"
          className="rounded-lg bg-[#573FD1] px-8 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
        >
          Confirm
        </button>
      </div>
    </div>
  );
};

export default ClaimsProcessorView;
