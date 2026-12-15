import type { RefObject } from "react";
import type { DebtorRecord } from "../data/mockDefaultersRecords";
import {
  getDebtorStatusBadgeClass,
  getDebtorCategoryBadgeClass,
} from "../lib/debtorStatusStyles";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: DebtorRecord[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement>;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString("en-NG");
}

// ─── Component ────────────────────────────────────────────────────────────────

const DebtorsTable = ({ records, currentPage, pageSize, tableRef }: Props) => {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full min-w-[1100px] text-left text-sm"
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              S/N
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Name
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Date | Time
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Category
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Invoice Ref
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Total Billed (₦)
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Amount Paid (₦)
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Outstanding Balance (₦)
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Due Date
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Status
            </th>
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {records.length > 0 ? (
            records.map((rec, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;
              const isFirstOnFirstPage = sn === 1;

              return (
                <tr
                  key={rec.id}
                  className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    isFirstOnFirstPage ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  {/* S/N */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Name */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {rec.patientName}
                  </td>

                  {/* Date | Time */}
                  <td className="px-3 py-3.5">
                    <div className="text-gray-900">{formatDate(rec.date)}</div>
                    <div className="mt-0.5 text-xs text-gray-500">{rec.time}</div>
                  </td>

                  {/* Category badge */}
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${getDebtorCategoryBadgeClass(rec.category)}`}
                    >
                      {rec.category}
                    </span>
                  </td>

                  {/* Invoice Ref */}
                  <td className="px-3 py-3.5 font-mono text-xs text-gray-800">
                    {rec.invoiceRef}
                  </td>

                  {/* Total Billed */}
                  <td className="px-3 py-3.5 text-gray-900">
                    {formatCurrency(rec.totalBilled)}
                  </td>

                  {/* Amount Paid */}
                  <td className="px-3 py-3.5 text-gray-900">
                    {formatCurrency(rec.amountPaid)}
                  </td>

                  {/* Outstanding Balance */}
                  <td className="px-3 py-3.5 font-semibold text-red-600">
                    {formatCurrency(rec.outstandingBalance)}
                  </td>

                  {/* Due Date — date + days-since-visit sub-label */}
                  <td className="px-3 py-3.5">
                    <div className="text-gray-900">{formatDate(rec.dueDate)}</div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      cont'd {rec.daysSinceVisit} days of visit
                    </div>
                  </td>

                  {/* Status badge */}
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex items-center rounded px-2.5 py-0.5 text-xs font-semibold ${getDebtorStatusBadgeClass(rec.status)}`}
                    >
                      {rec.status}
                    </span>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={10}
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

export default DebtorsTable;
