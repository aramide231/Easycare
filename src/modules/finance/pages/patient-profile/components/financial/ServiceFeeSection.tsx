import { useState } from "react";
import { ChevronUp } from "lucide-react";
import type { ServiceLine } from "../../data/patientProfileTypes";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  /** Section label shown in the purple header badge e.g. "ACCOMODATION" */
  label: string;
  /** Optional seed rows pre-populated in the table */
  seedLines?: ServiceLine[];
  /** Called whenever the lines array changes */
  onChange?: (lines: ServiceLine[]) => void;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatAmount(n: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)}`;
}

// ─── Trash SVG ────────────────────────────────────────────────────────────────

const TrashIcon = () => (
  <svg
    className="h-3.5 w-3.5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    />
  </svg>
);

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Reusable accordion section for the Service Fee Step 2 form.
 *
 * Design spec (identical across all 9 sections):
 *   Header  : purple filled label badge + ChevronUp collapse arrow
 *   Inputs  : SERVICE (full-width), PRICE | DURATION | AMOUNT | Add
 *   Table   : S/N | SERVICE | PRICE | DURATION | AMOUNT | red delete icon
 */
const ServiceFeeSection = ({ label, seedLines = [], onChange }: Props) => {
  const [open, setOpen] = useState(true);
  const [lines, setLines] = useState<ServiceLine[]>(seedLines);
  const [nextId, setNextId] = useState(seedLines.length + 1);

  const [service, setService] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [amount, setAmount] = useState("");

  const handleAdd = () => {
    if (!service.trim()) return;
    const updated = [
      ...lines,
      {
        id: nextId,
        service: service.trim(),
        price: Number(price) || 0,
        duration: duration.trim() || "—",
        amount: Number(amount) || 0,
      },
    ];
    setLines(updated);
    onChange?.(updated);
    setNextId((n) => n + 1);
    setService("");
    setPrice("");
    setDuration("");
    setAmount("");
  };

  const handleDelete = (id: number) => {
    const updated = lines.filter((l) => l.id !== id);
    setLines(updated);
    onChange?.(updated);
  };

  return (
    <div className="mb-4 rounded-xl">
      {/* ── Accordion header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between rounded-t-xl bg-white px-4 py-3">
        <span className="rounded-l rounded-tr bg-[#573FD1] px-4 py-1 text-xs font-semibold uppercase tracking-wide text-white text-nowrap">
          {label}
        </span>
        <div className="self-end border border-[#573FD1] w-full" />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded p-1 text-gray-500 transition hover:bg-gray-100"
          aria-label={open ? "Collapse" : "Expand"}
        >
          <ChevronUp
            size={16}
            className={`transition-transform duration-200 ${
              open ? "rotate-0" : "rotate-180"
            }`}
          />
        </button>
      </div>

      {open && (
        <div className="px-4 pb-4 pt-4">
          {/* SERVICE input */}
          <div className="border border-[#D4D4D4] rounded-xl p-4">
            <div className="mb-4">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-700">
                Service
              </label>
              <input
                type="text"
                value={service}
                onChange={(e) => setService(e.target.value)}
                placeholder="Enter service"
                className="w-full rounded-lg border border-[#D4D4D4] px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
              />
            </div>

            {/* PRICE | DURATION | AMOUNT | Add */}
            <div className="mb-4 flex items-end gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-700">
                  Price
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Enter Price"
                  className="w-full rounded-lg border border-[#D4D4D4] px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-700">
                  Duration
                </label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Enter duration"
                  className="w-full rounded-lg border border-[#D4D4D4] px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-700">
                  Amount
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter Amount"
                  className="w-full rounded-lg border border-[#D4D4D4] px-3 py-2.5 text-sm text-gray-700 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                />
              </div>
              <button
                type="button"
                onClick={handleAdd}
                className="rounded-lg bg-[#573FD1] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
              >
                Add
              </button>
            </div>

            {/* Service lines mini-table */}
            {lines.length > 0 && (
              <div className="overflow-x-auto border-t border-[#D4D4D4]">
                <table className="w-full min-w-[500px] text-left text-xs mt-4">
                  <thead>
                    <tr className="border-b border-[#D4D4D4] bg-gray-50">
                      {[
                        "S/N",
                        "Service",
                        "Price",
                        "Duration",
                        "Amount",
                        "",
                      ].map((col) => (
                        <th
                          key={col}
                          className="px-3 py-2 font-semibold uppercase tracking-wide text-[#A5A5A5]"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line, index) => (
                      <tr
                        key={line.id}
                        className="border-b border-[#D4D4D4] last:border-b-0 hover:bg-gray-50"
                      >
                        <td className="px-3 py-2.5 font-medium text-gray-900">
                          {index + 1}
                        </td>
                        <td className="px-3 py-2.5 text-gray-800">
                          {line.service}
                        </td>
                        <td className="px-3 py-2.5 text-gray-800">
                          {formatAmount(line.price)}
                        </td>
                        <td className="px-3 py-2.5 text-gray-800">
                          {line.duration}
                        </td>
                        <td className="px-3 py-2.5 text-gray-800">
                          {formatAmount(line.amount)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDelete(line.id)}
                            className="rounded p-1 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                            aria-label="Remove service line"
                          >
                            <TrashIcon />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceFeeSection;
