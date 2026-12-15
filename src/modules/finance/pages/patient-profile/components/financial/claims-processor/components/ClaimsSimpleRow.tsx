import { ChevronDown } from "lucide-react";
import type {
  ClaimsConsultationRow,
  ClaimsInvestigationRow,
  ClaimsRowAction,
  ClaimsRowStatus,
} from "../data/mockClaimsProcessorFormData";
import { ACTION_OPTIONS } from "../data/mockClaimsProcessorFormData";
import {
  getStatusButtonClass,
  statusFromAction,
} from "../lib/claimsStatusStyles";

// ─── Types ────────────────────────────────────────────────────────────────────

type SimpleRow = ClaimsConsultationRow | ClaimsInvestigationRow;

type Props = {
  row: SimpleRow;
  onChange: (updated: SimpleRow) => void;
};

// ─── Shared input style ───────────────────────────────────────────────────────

const INPUT =
  "w-full rounded border border-[#D4D4D4] bg-white px-2.5 py-2 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const LABEL =
  "mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#A5A5A5]";

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * One editable row inside the CONSULTATION or INVESTIGATIONS section.
 *
 * Layout (from image):
 *   Row 1: DETAILS (wide) | COST | P/AUTH CODE
 *   Row 2: ACTION dropdown | STATUS pill button
 *
 * STATUS pill is derived from the ACTION dropdown value and reflects as a
 * coloured solid button: ACCEPT=green, DECLINED=red, PARTIAL=orange.
 */
const ClaimsSimpleRow = ({ row, onChange }: Props) => {
  const handleField = <K extends keyof SimpleRow>(
    key: K,
    value: SimpleRow[K],
  ) => {
    onChange({ ...row, [key]: value } as SimpleRow);
  };

  const handleActionChange = (action: ClaimsRowAction) => {
    const derivedStatus: ClaimsRowStatus = statusFromAction(action);
    onChange({ ...row, action, status: derivedStatus } as SimpleRow);
  };

  return (
    <div className="mb-3 rounded-lg border border-[#D4D4D4] bg-white p-3">
      {/* ── Row 1: DETAILS | COST | P/AUTH CODE ──────────────────────── */}
      <div className="mb-2 grid grid-cols-[1fr_120px_160px] gap-3">
        {/* DETAILS */}
        <div>
          <p className={LABEL}>Details</p>
          <input
            type="text"
            value={row.details}
            onChange={(e) => handleField("details", e.target.value)}
            placeholder="Enter details"
            className={INPUT}
          />
        </div>

        {/* COST */}
        <div>
          <p className={LABEL}>Cost</p>
          <input
            type="text"
            value={row.cost}
            onChange={(e) => handleField("cost", e.target.value)}
            placeholder="N0,000"
            className={INPUT}
          />
        </div>

        {/* P/AUTH CODE */}
        <div>
          <p className={LABEL}>P/Auth Code</p>
          <input
            type="text"
            value={row.pAuthCode}
            onChange={(e) => handleField("pAuthCode", e.target.value)}
            placeholder="Enter PA Code"
            className={INPUT}
          />
        </div>
      </div>

      {/* ── Row 2: ACTION dropdown | STATUS button ────────────────────── */}
      <div className="flex items-center gap-3">
        {/* ACTION dropdown */}
        <div className="relative w-[140px]">
          <p className={LABEL}>Action</p>
          <div className="relative">
            <select
              value={row.action}
              onChange={(e) =>
                handleActionChange(e.target.value as ClaimsRowAction)
              }
              className="w-full appearance-none rounded border border-[#D4D4D4] bg-white py-2 pl-2.5 pr-7 text-xs text-gray-800 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>

        {/* STATUS pill button */}
        <div>
          <p className={LABEL}>Status</p>
          <button
            type="button"
            className={`rounded px-5 py-2 text-xs font-bold tracking-wide ${getStatusButtonClass(row.status)}`}
          >
            {row.status}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClaimsSimpleRow;
