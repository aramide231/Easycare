import type { RefObject } from "react";
import type { RecentPayment } from "@finance/pages/dashboard/data/mockRecentPayments";
import { getPaymentTypeClass } from "@finance/pages/dashboard/lib/paymentTypeStyles";
import { formatNaira } from "@finance/pages/dashboard/lib/formatCurrency";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: RecentPayment[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Exact column-for-column replica of the RecentPaymentsLog dashboard table:
 *   SN | PATIENT NAME | PATIENT TYPE | REG DATE | INVOICE NUMBER |
 *   PAYMENT DESC | RX GUIDE | AMOUNT PAID (N) | PAYMENT MODE | STAFF
 *
 * Row-click side-panel and Create Invoice are dashboard-only concerns
 * and are intentionally omitted here.
 */
const RevenueLogsTable = ({
  records,
  currentPage,
  pageSize,
  tableRef,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full min-w-[1200px] text-left text-sm"
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            {[
              "SN",
              "Patient Name",
              "Patient Type",
              "Reg Date",
              "Invoice Number",
              "Payment Desc",
              "Rx Guide",
              "Amount Paid (N)",
              "Payment Mode",
              "Staff",
            ].map((col) => (
              <th
                key={col}
                className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {records.length > 0 ? (
            records.map((payment, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;
              const isFirst = index === 0 && currentPage === 1;

              return (
                <tr
                  key={payment.id}
                  className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    isFirst ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  {/* SN */}
                  <td className="px-3 py-3 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Patient Name — two-line */}
                  <td className="px-3 py-3">
                    <div className="font-medium text-gray-900">
                      {payment.patientName}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {payment.patientId} | {payment.phoneNumber}
                    </div>
                  </td>

                  {/* Patient Type — badge */}
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-lg px-2 py-1 text-xs font-medium ${getPaymentTypeClass(payment.patientType)}`}
                    >
                      {payment.patientType}
                    </span>
                  </td>

                  {/* Reg Date — two-line */}
                  <td className="px-3 py-3">
                    <div className="text-gray-900">{payment.regDate}</div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {payment.regTime}
                    </div>
                  </td>

                  {/* Invoice Number */}
                  <td className="px-3 py-3 text-gray-900">
                    {payment.invoiceNumber}
                  </td>

                  {/* Payment Desc */}
                  <td className="px-3 py-3 text-gray-900">
                    {payment.paymentDesc}
                  </td>

                  {/* Rx Guide */}
                  <td className="px-3 py-3 text-gray-800">
                    {payment.rxGuide}
                  </td>

                  {/* Amount Paid */}
                  <td className="px-3 py-3 font-medium text-gray-900">
                    {formatNaira(payment.amountPaid)}
                  </td>

                  {/* Payment Mode */}
                  <td className="px-3 py-3 text-gray-800">
                    {payment.paymentMode}
                  </td>

                  {/* Staff */}
                  <td className="px-3 py-3 text-gray-800">{payment.staff}</td>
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

export default RevenueLogsTable;
