import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import type { AdmissionBillLine } from "../../../data/mockAdmissionBillData";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  label: string;
  lines: AdmissionBillLine[];
};

// ─── Formatter ────────────────────────────────────────────────────────────────

function formatN(n: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n)}.00`;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Design spec:
 *   Header row: bold uppercase section name left + bold total right + chevron toggle
 *   Sub-table (visible when expanded): S/N | SERVICE | RATE | DURATION | AMOUNT
 *   Table header: `text-[#A5A5A5]` uppercase xs tracking
 *   Table rows: plain text, hover:bg-gray-50, border-b border-[#D4D4D4]
 */
const AdmissionBillSection = ({ label, lines }: Props) => {
  const [open, setOpen] = useState(true);

  const total = lines.reduce((sum, l) => sum + l.amount, 0);

  return (
    <div className="mb-2 border border-[#D4D4D4] px-4 py-2 rounded-xl">
      {/* ── Section header ──────────────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between border-b border-[#D4D4D4] py-3 text-left"
      >
        <span className="text-sm font-bold uppercase tracking-wide text-gray-800">
          {label}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-gray-900">
            {formatN(total)}
          </span>
          {open ? (
            <ChevronUp size={15} className="text-gray-500" />
          ) : (
            <ChevronDown size={15} className="text-gray-500" />
          )}
        </div>
      </button>

      {/* ── Sub-table ───────────────────────────────────────────────── */}
      {open && (
        <div className="overflow-x-auto pt-1">
          <table className="w-full text-left text-xs mb-2">
            <thead>
              <tr className="border-b border-[#D4D4D4]">
                <th className="py-2 pr-3 font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  S/N
                </th>
                <th className="py-2 pr-3 font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Service
                </th>
                <th className="py-2 pr-3 font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Rate
                </th>
                <th className="py-2 pr-3 font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Duration
                </th>
                <th className="py-2 font-semibold uppercase tracking-wide text-[#A5A5A5]">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="border-b border-[#D4D4D4]">
              {lines.map((line, index) => (
                <tr
                  key={line.id}
                  className="border-b border-[#D4D4D4] last:border-b-0 hover:bg-gray-50"
                >
                  <td className="py-2.5 pr-3 font-medium text-gray-900">
                    {index + 1}
                  </td>
                  <td className="py-2.5 pr-3 text-gray-800">{line.service}</td>
                  <td className="py-2.5 pr-3 text-gray-800">
                    {formatN(line.rate)}
                  </td>
                  <td className="py-2.5 pr-3 text-gray-800">{line.duration}</td>
                  <td className="py-2.5 font-medium text-gray-900">
                    {formatN(line.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdmissionBillSection;
