import type { RefObject } from "react";
import type {
  ExpenditureEntry,
  ExpenditureMode,
} from "@finance/pages/dashboard/data/mockExpenditures";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: ExpenditureEntry[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
};

// ─── Amount formatter ─────────────────────────────────────────────────────────

/**
 * Dashboard renders amounts via Intl.NumberFormat("en-NG") with 2 decimals
 * but without the ₦ prefix — matches the AMOUNT PAID (N) column exactly.
 */
function formatAmount(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

// ─── Payment method label ─────────────────────────────────────────────────────

function modeLabel(mode: ExpenditureMode): string {
  return mode === "CASH" ? "Cash" : "Transfer";
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Column-for-column replica of RecentExpenditureTable (dashboard):
 *   SN | RECIPIENT NAME | DATE | AMOUNT PAID (N) | NARRATION | PAYMENT METHOD | STAFF NAME | ACTION
 *
 * Row-click side-panel, New Expenditure button, and modal are dashboard-only
 * concerns and are intentionally omitted here.
 */
const ExpenditureLogsTable = ({
  records,
  currentPage,
  pageSize,
  tableRef,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full min-w-[1100px] text-left text-sm"
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            {[
              { key: "sn",      label: "SN",                width: "w-10" },
              { key: "name",    label: "Recipient Name",    width: "" },
              { key: "date",    label: "Date",              width: "" },
              { key: "amount",  label: "Amount Paid (N)",   width: "" },
              { key: "narr",    label: "Narration",         width: "" },
              { key: "method",  label: "Payment Method",    width: "" },
              { key: "staff",   label: "Staff Name",        width: "" },
              { key: "action",  label: "Action",            width: "text-center" },
            ].map(({ key, label, width }) => (
              <th
                key={key}
                className={`px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5] ${width}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {records.length > 0 ? (
            records.map((entry, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;
              const isFirst = index === 0 && currentPage === 1;

              return (
                <tr
                  key={entry.id}
                  className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    isFirst ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  {/* SN */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Recipient Name — two-line */}
                  <td className="px-3 py-3.5">
                    <div className="font-medium text-gray-900">
                      {entry.recipientName}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {entry.recipientPhone}
                    </div>
                  </td>

                  {/* Date — two-line */}
                  <td className="px-3 py-3.5">
                    <div className="text-gray-900">{entry.date}</div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {entry.time}
                    </div>
                  </td>

                  {/* Amount Paid */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatAmount(entry.amountPaid)}
                  </td>

                  {/* Narration */}
                  <td className="px-3 py-3.5 text-gray-700">
                    {entry.narration}
                  </td>

                  {/* Payment Method */}
                  <td className="px-3 py-3.5 text-gray-900">
                    {modeLabel(entry.mode)}
                  </td>

                  {/* Staff Name */}
                  <td className="px-3 py-3.5 text-gray-900">{entry.staff}</td>

                  {/* Action — delete icon, same as dashboard */}
                  <td className="px-3 py-3.5 text-center">
                    <button
                      type="button"
                      className="rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                      aria-label="Delete entry"
                    >
                      <svg
                        className="h-4 w-4"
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
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={8}
                className="py-16 text-center text-sm text-gray-400"
              >
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ExpenditureLogsTable;
