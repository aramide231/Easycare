import { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Plus } from "lucide-react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { parseLogDateTime } from "@/lib/dateTime";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import ReportsDateFilter, {
  type ReportsDateRange,
} from "@finance/shared/components/ReportsDateFilter";
import { getPaymentTypeClass } from "../lib/paymentTypeStyles";
import { formatNaira } from "../lib/formatCurrency";
import {
  buildMockRecentPayments,
  FINANCE_PAGE_SIZE,
  type RecentPayment,
} from "../data/mockRecentPayments";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  selectedPaymentId: number | null;
  onSelectPayment: (payment: RecentPayment) => void;
  revenueExpanded?: boolean;
  earningsExpanded?: boolean;
};

// ─── Component ────────────────────────────────────────────────────────────────

const RecentPaymentsLog = ({
  selectedPaymentId,
  onSelectPayment,
  revenueExpanded = false,
  earningsExpanded = false,
}: Props) => {
  const allPayments = useMemo(() => buildMockRecentPayments(), []);
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<ReportsDateRange | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);

  // ── Reset date range when collapsing back to default ─────────────────────

  useEffect(() => {
    if (!revenueExpanded) {
      setDateRange(null);
    }
  }, [revenueExpanded]);

  // ── Filter logic ──────────────────────────────────────────────────────────

  const filteredPayments = useMemo(() => {
    const q = search.toLowerCase().trim();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return allPayments.filter((payment) => {
      const matchesSearch =
        !q ||
        payment.patientName.toLowerCase().includes(q) ||
        payment.amountPaid.toString().includes(q) ||
        payment.invoiceNumber.toLowerCase().includes(q);

      // Earnings expanded → today only
      if (earningsExpanded) {
        const paymentDate = parseLogDateTime(payment.regDate, payment.regTime);
        if (!paymentDate) return false;
        paymentDate.setHours(0, 0, 0, 0);
        return matchesSearch && paymentDate.getTime() === today.getTime();
      }

      // Revenue expanded + date range selected → filter by range
      if (revenueExpanded && dateRange) {
        const paymentDate = parseLogDateTime(payment.regDate, payment.regTime);
        if (!paymentDate) return false;
        const rangeStart = new Date(dateRange.startDate);
        rangeStart.setHours(0, 0, 0, 0);
        const rangeEnd = new Date(dateRange.endDate);
        rangeEnd.setHours(23, 59, 59, 999);
        return (
          matchesSearch && paymentDate >= rangeStart && paymentDate <= rangeEnd
        );
      }

      return matchesSearch;
    });
  }, [allPayments, search, dateRange, revenueExpanded, earningsExpanded]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filteredPayments, FINANCE_PAGE_SIZE);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, dateRange?.startDate, dateRange?.endDate, setCurrentPage]);

  const isAnyExpanded = revenueExpanded || earningsExpanded;

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-4 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="shrink-0 text-base font-semibold text-gray-900">
          Recent Payments
        </h2>

        <div className="flex flex-1 items-center gap-2">
          <LogSearchBar
            placeholder="Search with surname, other names, or invoice Number"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
            className="flex-1"
          />

          {/* ── Default: Create Invoice only ─────────────────────────── */}
          {!isAnyExpanded && (
            <button
              type="button"
              className="flex shrink-0 items-center gap-2 rounded-lg bg-[#573FD1] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4730b8]"
            >
              <Plus size={16} strokeWidth={2.5} />
              Create Invoice
            </button>
          )}

          {/* ── Earnings expanded: locked Today badge + Export ─────────── */}
          {earningsExpanded && (
            <>
              <button
                type="button"
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[#573FD1] bg-[#573FD1] px-3 py-2 text-xs font-medium text-white"
              >
                <Calendar size={14} />
                Today
              </button>
              <ExportButton reportTitle="Recent Payments" tableRef={tableRef} />
            </>
          )}

          {/* ── Revenue expanded: date range filter + Export ────────────── */}
          {revenueExpanded && (
            <>
              <ReportsDateFilter
                value={dateRange}
                onChange={(range) => {
                  setDateRange(range);
                  setCurrentPage(1);
                }}
              />
              <ExportButton reportTitle="Recent Payments" tableRef={tableRef} />
            </>
          )}
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table
          ref={tableRef}
          className="w-full min-w-[1200px] text-left text-sm"
        >
          <thead className="text-xs font-medium uppercase tracking-wide text-[#A5A5A5]">
            <tr>
              <th className="px-3 py-2">SN</th>
              <th className="px-3 py-2">PATIENT NAME</th>
              <th className="px-3 py-2">PATIENT TYPE</th>
              <th className="px-3 py-2">REG DATE</th>
              <th className="px-3 py-2">INVOICE NUMBER</th>
              <th className="px-3 py-2">PAYMENT DESC</th>
              <th className="px-3 py-2">RX GUIDE</th>
              <th className="px-3 py-2">AMOUNT PAID (N)</th>
              <th className="px-3 py-2">PAYMENT MODE</th>
              <th className="px-3 py-2">STAFF</th>
            </tr>
          </thead>
          <tbody>
            {paginatedItems.length > 0 ? (
              paginatedItems.map((payment, index) => (
                <tr
                  key={payment.id}
                  onClick={() => onSelectPayment(payment)}
                  className={`cursor-pointer border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    selectedPaymentId === payment.id ? "bg-[#EEECFA]/60" : ""
                  }`}
                >
                  <td className="px-3 py-3 font-medium text-gray-900">
                    {(currentPage - 1) * pageSize + index + 1}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-gray-900">
                      {payment.patientName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {payment.patientId} | {payment.phoneNumber}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-lg px-2 py-1 text-xs font-medium ${getPaymentTypeClass(payment.patientType)}`}
                    >
                      {payment.patientType}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="text-gray-900">{payment.regDate}</div>
                    <div className="text-xs text-gray-500">
                      {payment.regTime}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-gray-900">
                    {payment.invoiceNumber}
                  </td>
                  <td className="px-3 py-3 text-gray-900">
                    {payment.paymentDesc}
                  </td>
                  <td className="px-3 py-3 text-gray-800">{payment.rxGuide}</td>
                  <td className="px-3 py-3 font-medium text-gray-900">
                    {formatNaira(payment.amountPaid)}
                  </td>
                  <td className="px-3 py-3 text-gray-800">
                    {payment.paymentMode}
                  </td>
                  <td className="px-3 py-3 text-gray-800">{payment.staff}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={10}
                  className="px-4 py-10 text-center text-sm text-gray-500"
                >
                  No payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default RecentPaymentsLog;
