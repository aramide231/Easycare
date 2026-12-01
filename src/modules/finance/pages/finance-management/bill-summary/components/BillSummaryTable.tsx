import type { RefObject } from "react";
import type { BillSummaryRecord } from "../data/mockBillSummaryRecords";
import { formatNaira } from "@finance/pages/dashboard/lib/formatCurrency";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: BillSummaryRecord[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
};

// ─── Component ────────────────────────────────────────────────────────────────

const BillSummaryTable = ({
  records,
  currentPage,
  pageSize,
  tableRef,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table ref={tableRef} className="w-full min-w-[1100px] text-left text-sm">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              SN
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              HMO
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              P. Code
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Treatment Guide
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              No of Visits
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Accumulated Total Bill
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Amount Paid
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Outstanding Balance
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Claims Processor
            </th>
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {records.length > 0 ? (
            records.map((rec, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;

              return (
                <tr
                  key={rec.id}
                  className="border-b border-[#D4D4D4] bg-white transition hover:bg-gray-50"
                >
                  {/* SN */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* HMO */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {rec.hmo}
                  </td>

                  {/* Provider Code */}
                  <td className="px-3 py-3.5 text-gray-800">
                    {rec.providerCode}
                  </td>

                  {/* Treatment Guide */}
                  <td className="px-3 py-3.5 text-gray-800">
                    {rec.treatmentGuide}
                  </td>

                  {/* Frequency */}
                  <td className="px-3 py-3.5 text-gray-900">{rec.frequency}</td>

                  {/* Accumulated Total Bill */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatNaira(rec.accumulatedTotalBill)}
                  </td>

                  {/* Amount Paid */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatNaira(rec.amountPaid)}
                  </td>

                  {/* Outstanding Balance */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatNaira(rec.outstandingBalance)}
                  </td>

                  {/* Claims Processor */}
                  <td className="px-3 py-3.5">
                    {rec.claimsProcessorId ? (
                      <button
                        type="button"
                        className="text-sm font-medium text-[#573FD1] underline underline-offset-2 transition hover:text-[#4730b8]"
                      >
                        View
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={9}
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

export default BillSummaryTable;
