import { ChevronDown } from "lucide-react";
import type {
  ClaimsMedicationRow as MedRow,
  ClaimsRowAction,
  MedicationDosage,
  MedicationDuration,
} from "../data/mockClaimsProcessorFormData";
import {
  ACTION_OPTIONS,
  DOSAGE_OPTIONS,
  DURATION_OPTIONS,
} from "../data/mockClaimsProcessorFormData";
import {
  getStatusButtonClass,
  statusFromAction,
} from "../lib/claimsStatusStyles";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  row: MedRow;
  onChange: (updated: MedRow) => void;
};

// ─── Shared styles ────────────────────────────────────────────────────────────

const INPUT =
  "w-full rounded border border-[#D4D4D4] bg-white px-2.5 py-2 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

const LABEL =
  "mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#A5A5A5]";

const SELECT_WRAP = "relative";

const SELECT_CLS =
  "w-full appearance-none rounded border border-[#D4D4D4] bg-white py-2 pl-2.5 pr-6 text-xs text-gray-800 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]";

// ─── Inline select helper ─────────────────────────────────────────────────────

function SelectField<T extends string>({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  placeholder: string;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className={LABEL}>{label}</p>
      <div className={SELECT_WRAP}>
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className={SELECT_CLS}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <ChevronDown
          size={11}
          className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400"
        />
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * One editable row inside the MEDICATION section.
 *
 * Layout (from image) — two sub-rows:
 *
 *   Row 1: DETAILS (wider) | STRENGTH (green-bg pill input) | DOSAGE | INTERVALS | DURATION
 *   Row 2: QTY | PRICE/DAY | P/AUTH CODE | ACTION dropdown | STATUS button
 */
const ClaimsMedicationRow = ({ row, onChange }: Props) => {
  const set = <K extends keyof MedRow>(key: K, value: MedRow[K]) =>
    onChange({ ...row, [key]: value });

  const handleActionChange = (action: ClaimsRowAction) => {
    onChange({ ...row, action, status: statusFromAction(action) });
  };

  return (
    <div className="mb-3 rounded-lg border border-[#D4D4D4] bg-white p-3">
      {/* ── Sub-row 1: DETAILS | STRENGTH | DOSAGE | INTERVALS | DURATION ── */}
      <div className="mb-2 grid grid-cols-[1fr_100px_90px_80px_90px] gap-3">
        {/* DETAILS */}
        <div>
          <p className={LABEL}>Details</p>
          <input
            type="text"
            value={row.details}
            onChange={(e) => set("details", e.target.value)}
            placeholder="Enter medication"
            className={INPUT}
          />
        </div>

        {/* STRENGTH — green background pill input as per design */}
        <div>
          <p className={LABEL}>Strength</p>
          <input
            type="text"
            value={row.strength}
            onChange={(e) => set("strength", e.target.value)}
            placeholder="e.g. 500ml"
            className="w-full rounded border border-[#22C55E] bg-[#DCFCE7] px-2.5 py-2 text-xs font-semibold text-[#15803D] placeholder:text-green-400 focus:border-[#22C55E] focus:outline-none focus:ring-1 focus:ring-[#22C55E]"
          />
        </div>

        {/* DOSAGE */}
        <SelectField<MedicationDosage>
          label="Dosage"
          value={row.dosage}
          options={DOSAGE_OPTIONS}
          placeholder="Select"
          onChange={(v) => set("dosage", v)}
        />

        {/* INTERVALS */}
        <div>
          <p className={LABEL}>Intervals</p>
          <input
            type="number"
            value={row.intervals}
            onChange={(e) => set("intervals", e.target.value)}
            placeholder="0"
            className={INPUT}
          />
        </div>

        {/* DURATION */}
        <SelectField<MedicationDuration>
          label="Duration"
          value={row.duration}
          options={DURATION_OPTIONS}
          placeholder="Select"
          onChange={(v) => set("duration", v)}
        />
      </div>

      {/* ── Sub-row 2: QTY | PRICE/DAY | P/AUTH CODE | ACTION | STATUS ─── */}
      <div className="flex items-end gap-3">
        {/* QTY */}
        <div className="w-16">
          <p className={LABEL}>QTY</p>
          <input
            type="number"
            value={row.qty}
            onChange={(e) => set("qty", e.target.value)}
            placeholder="0"
            className={INPUT}
          />
        </div>

        {/* PRICE/DAY */}
        <div className="w-20">
          <p className={LABEL}>Price/Day</p>
          <input
            type="number"
            value={row.pricePerDay}
            onChange={(e) => set("pricePerDay", e.target.value)}
            placeholder="0"
            className={INPUT}
          />
        </div>

        {/* P/AUTH CODE */}
        <div className="flex-1">
          <p className={LABEL}>P/Auth Code</p>
          <input
            type="text"
            value={row.pAuthCode}
            onChange={(e) => set("pAuthCode", e.target.value)}
            placeholder="Enter PA Code"
            className={INPUT}
          />
        </div>

        {/* ACTION dropdown */}
        <div className="w-[120px]">
          <p className={LABEL}>Action</p>
          <div className="relative">
            <select
              value={row.action}
              onChange={(e) =>
                handleActionChange(e.target.value as ClaimsRowAction)
              }
              className={SELECT_CLS}
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown
              size={11}
              className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>

        {/* STATUS button */}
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

export default ClaimsMedicationRow;
