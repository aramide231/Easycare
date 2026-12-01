import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, User } from "lucide-react";
import type { SectionData } from "./ServiceFeeForm";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  patientName: string;
  patientId: string;
  /** Insurance coverage percentage e.g. 20 for "20%" */
  insuranceCoveragePercent?: number;
  sections: SectionData[];
  onClose: () => void;
  onConfirm: () => void;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Formats as "N 15,000.00" — plain N prefix with space, comma thousands,
 * two decimal places. Matches the design exactly.
 */
function formatN(n: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)}`;
}

// ─── Service group row ────────────────────────────────────────────────────────

/**
 * Design spec — lives inside the shared gray container, NO individual card bg:
 *   Title:    text-sm font-medium text-gray-700  + ChevronUp/Down right of label
 *   Amount:   text-sm font-medium text-gray-900  far right, same line as title
 *   Items:    indented pl-4, text-sm text-gray-400, stacked one per line
 *
 * Default expanded = true (chevron shows ∧ by default as in the image).
 */
type ServiceGroupRowProps = {
  label: string;
  amount: number;
  serviceNames: string[];
};

const ServiceGroupRow = ({
  label,
  amount,
  serviceNames,
}: ServiceGroupRowProps) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <div>
      {/* Title + amount row */}
      <div className="flex items-start justify-between gap-4">
        {/* Label + chevron toggle */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1 text-left"
        >
          <span className="text-sm font-medium text-gray-700">{label}</span>
          {expanded ? (
            <ChevronUp size={14} className="mt-0.5 shrink-0 text-gray-400" />
          ) : (
            <ChevronDown size={14} className="mt-0.5 shrink-0 text-gray-400" />
          )}
        </button>

        {/* Amount — right aligned */}
        <span className="shrink-0 text-sm font-medium text-gray-900">
          {formatN(amount)}
        </span>
      </div>

      {/* Expanded service list — indented, stacked, lighter text */}
      {expanded && serviceNames.length > 0 && (
        <div className="mt-1 space-y-0.5 pl-4">
          {serviceNames.map((name, i) => (
            <p key={i} className="text-sm text-gray-400">
              {name}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

const AdmissionBillModal = ({
  patientName,
  patientId,
  insuranceCoveragePercent = 20,
  sections,
  onClose,
  onConfirm,
}: Props) => {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on backdrop click
  useEffect(() => {
    function handlePointerDown(e: PointerEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onClose]);

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // Only sections with at least one line
  const activeSections = sections.filter((s) => s.lines.length > 0);

  // Bill calculations
  const subtotal = activeSections.reduce(
    (sum, s) => sum + s.lines.reduce((a, l) => a + l.amount, 0),
    0,
  );
  const insuranceDeduction = Math.round(
    (subtotal * insuranceCoveragePercent) / 100,
  );
  const total = subtotal - insuranceDeduction;

  return (
    // ── Backdrop ──────────────────────────────────────────────────────────────
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      {/* ── Modal panel ─────────────────────────────────────────────────────── */}
      <div
        ref={panelRef}
        className="flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* ── Scrollable body ──────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 pb-2 pt-6">
          {/* Back arrow */}
          <button
            type="button"
            onClick={onClose}
            className="mb-5 flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-500 transition hover:bg-gray-50"
            aria-label="Go back"
          >
            <ChevronLeft size={16} />
          </button>

          {/* Title + subtitle */}
          <h2 className="text-xl font-bold text-gray-900">
            Confirm Bill Details
          </h2>
          <p className="mb-4 mt-1 text-sm text-gray-500">
            Review charges before confirmation
          </p>

          {/* Patient pill — orange bg, person icon, name + ID */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-2">
            <User size={15} className="shrink-0 text-[#FA7401]" />
            <span className="text-sm font-medium text-[#FA7401]">
              {patientName} ({patientId})
            </span>
          </div>

          {/* "Selected Services" label */}
          <h3 className="mb-3 text-sm font-semibold text-gray-900">
            Selected Services
          </h3>

          {/* ── All service groups inside ONE shared gray container ───────── */}
          <div className="mb-4 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
            {activeSections.length === 0 ? (
              <p className="text-sm text-gray-400">No services added yet.</p>
            ) : (
              <div className="space-y-4">
                {activeSections.map((sec) => {
                  const sectionTotal = sec.lines.reduce(
                    (a, l) => a + l.amount,
                    0,
                  );
                  const serviceNames = sec.lines.map((l) => l.service);

                  return (
                    <ServiceGroupRow
                      key={sec.label}
                      label={sec.label}
                      amount={sectionTotal}
                      serviceNames={serviceNames}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* ── Bill Breakdown ────────────────────────────────────────────── */}
          <div className="mb-2 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
            {/* Subtotal */}
            <div className="flex items-center justify-between px-4 pt-4 pb-2">
              <span className="text-sm text-gray-700">Subtotal</span>
              <span className="text-sm font-medium text-gray-900">
                {formatN(subtotal)}
              </span>
            </div>

            {/* Insurance Coverage */}
            <div className="flex items-center justify-between px-4 pb-3">
              <span className="text-sm text-gray-700">
                Insurance Coverage ({insuranceCoveragePercent}%)
              </span>
              <span className="text-sm font-medium text-gray-900">
                -{formatN(insuranceDeduction)}
              </span>
            </div>

            {/* Total — orange bg fills full width flush to bottom */}
            <div className="flex items-center justify-between bg-orange-50 px-4 py-3">
              <span className="text-sm font-bold text-[#FA7401]">Total</span>
              <span className="text-sm font-bold text-[#FA7401]">
                {formatN(total)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Confirm button ───────────────────────────────────────────────── */}
        <div className="px-6 pb-6 pt-4">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full rounded-xl bg-[#573FD1] py-3 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdmissionBillModal;
