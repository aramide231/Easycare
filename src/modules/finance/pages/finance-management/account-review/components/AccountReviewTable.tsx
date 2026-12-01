import type { RefObject } from "react";
import type { AccountReviewRecord } from "../data/mockAccountReviewRecords";
import { formatNaira } from "@finance/pages/dashboard/lib/formatCurrency";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: AccountReviewRecord[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
  onDelete: (id: number) => void;
};

// ─── View badge ───────────────────────────────────────────────────────────────

const ViewBadge = () => (
  <button
    type="button"
    className="rounded border border-green-500 px-3 py-0.5 text-xs font-semibold text-green-600 transition hover:bg-green-50"
  >
    VIEW
  </button>
);

// ─── Component ────────────────────────────────────────────────────────────────

const AccountReviewTable = ({
  records,
  currentPage,
  pageSize,
  tableRef,
  onDelete,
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
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              SN
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Name
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Date &amp; Time
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Accumulated Total Bill (₦)
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Amount Paid (₦)
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Invoices
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Claims Processor
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Outstanding Balance
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Staff
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Actions
            </th>
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {records.length > 0 ? (
            records.map((rec, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;
              const isFirst = index === 0 && currentPage === 1;

              return (
                <tr
                  key={rec.id}
                  className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    isFirst ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  {/* SN */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Name */}
                  <td className="px-3 py-3.5">
                    <div className="font-medium text-gray-900">
                      {rec.patientName}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {rec.patientId} | {rec.phoneNumber}
                    </div>
                  </td>

                  {/* Date & Time */}
                  <td className="px-3 py-3.5">
                    <div className="text-gray-900">
                      {new Date(rec.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {rec.time}
                    </div>
                  </td>

                  {/* Accumulated Total Bill */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatNaira(rec.accumulatedTotalBill)}
                  </td>

                  {/* Amount Paid */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatNaira(rec.amountPaid)}
                  </td>

                  {/* Invoices VIEW */}
                  <td className="px-3 py-3.5">
                    <ViewBadge />
                  </td>

                  {/* Claims Processor VIEW */}
                  <td className="px-3 py-3.5">
                    <ViewBadge />
                  </td>

                  {/* Outstanding Balance */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatNaira(rec.outstandingBalance)}
                  </td>

                  {/* Staff */}
                  <td className="px-3 py-3.5 text-gray-800">{rec.staff}</td>

                  {/* Actions */}
                  <td className="px-3 py-3.5">
                    <button
                      type="button"
                      onClick={() => onDelete(rec.id)}
                      className="text-sm font-medium text-red-500 transition hover:text-red-700"
                    >
                      Delete
                    </button>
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

export default AccountReviewTable;
