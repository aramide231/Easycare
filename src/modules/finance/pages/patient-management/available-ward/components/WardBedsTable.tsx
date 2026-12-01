import type { RefObject } from "react";
import type { WardBed } from "../data/mockWardBeds";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  beds: WardBed[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
};

// ─── Amount formatter ─────────────────────────────────────────────────────────

function formatAmount(amount: number): string {
  return (
    "₦ " +
    new Intl.NumberFormat("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: WardBed["status"] }) {
  const isAvailable = status === "AVAILABLE";
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
        isAvailable ? "text-green-600" : "text-orange-500"
      }`}
    >
      <span
        className={`inline-block h-2 w-2 rounded-full ${
          isAvailable ? "bg-green-500" : "bg-orange-400"
        }`}
      />
      {status}
    </span>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

const WardBedsTable = ({
  beds,
  currentPage,
  pageSize,
  tableRef,
  onEdit,
  onDelete,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full min-w-[700px] text-left text-sm"
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              S/N
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Ward-Bed Name
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Ward-Bed Number
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Amount
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Status
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Action
            </th>
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {beds.length > 0 ? (
            beds.map((bed, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;
              const isFirstOnFirstPage = sn === 1;

              return (
                <tr
                  key={bed.id}
                  className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    isFirstOnFirstPage ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  {/* S/N */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Ward-Bed Name */}
                  <td className="px-3 py-3.5 text-gray-900">
                    {bed.wardBedName}
                  </td>

                  {/* Ward-Bed Number */}
                  <td className="px-3 py-3.5 text-gray-800">
                    {bed.wardBedNumber}
                  </td>

                  {/* Amount */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatAmount(bed.amount)}
                  </td>

                  {/* Status */}
                  <td className="px-3 py-3.5">
                    <StatusBadge status={bed.status} />
                  </td>

                  {/* Action */}
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(bed.id)}
                        className="rounded border border-[#573FD1] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#573FD1] transition hover:bg-[#EEECFA]"
                      >
                        EDIT
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(bed.id)}
                        className="rounded border border-red-400 bg-white px-2.5 py-0.5 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                      >
                        DELETE
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={6}
                className="py-16 text-center text-sm text-gray-400"
              >
                No ward beds found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default WardBedsTable;
