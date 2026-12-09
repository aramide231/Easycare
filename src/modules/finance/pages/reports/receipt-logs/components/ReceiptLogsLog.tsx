import { useRef, useState } from "react";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import PaymentHistoryReceiptModal from "@finance/pages/reports/payment-history-logs/components/PaymentHistoryReceiptModal";
import type { PaymentHistoryLogRecord } from "@finance/pages/reports/payment-history-logs/data/mockPaymentHistoryLogRecords";
import { useReceiptLogs } from "../hooks/useReceiptLogs";
import type { ReceiptLogRecord } from "../data/mockReceiptLogRecords";
import ReceiptLogsDateFilter from "./ReceiptLogsDateFilter";
import ReceiptLogsTable from "./ReceiptLogsTable";

// ─── Adapter ─────────────────────────────────────────────────────────────────

/**
 * Maps ReceiptLogRecord → PaymentHistoryLogRecord so the existing
 * PaymentHistoryReceiptModal can render receipt data without modification.
 *
 * Fields that exist on ReceiptLogRecord are mapped directly.
 * Receipt-specific modal fields (payeeName, payerUniqueId, etc.) are
 * derived from available data with sensible defaults.
 */
function toReceiptRecord(rec: ReceiptLogRecord): PaymentHistoryLogRecord {
  const formattedDate = new Date(rec.date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return {
    id: rec.id,
    patientName: rec.patientName,
    patientId: rec.patientId,
    phoneNumber: rec.phoneNumber,
    date: rec.date,
    time: rec.time,
    amount: rec.amountPaid,
    patientType: "PRIVATE",
    paymentType: "payment",
    remark: "Successful",
    // Receipt entry fields
    payeeName: rec.staff.toUpperCase(),
    payeePhone: "—",
    payerName: rec.patientName.toUpperCase(),
    payerUniqueId: rec.patientId,
    payerPhone: rec.phoneNumber,
    description: rec.treatmentGuide,
    transactionMethod: "Cash",
    transactionReceiptNo: `RCP-${String(rec.id).padStart(10, "0")}`,
    transactionDateTime: `${formattedDate} ${rec.time}`,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

const ReceiptLogsLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);

  // selectedRecord drives the receipt modal — null = closed
  const [selectedRecord, setSelectedRecord] = useState<ReceiptLogRecord | null>(
    null,
  );

  const {
    search,
    dateRange,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleSearch,
    handleDateRangeChange,
    handleDelete,
  } = useReceiptLogs();

  return (
    <>
      <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="shrink-0 text-base font-semibold text-gray-900">
            Search Accounts
          </h2>

          <div className="flex flex-1 items-center justify-between">
            <LogSearchBar
              placeholder="Search with recipient name, ID or Amount"
              value={search}
              onChange={handleSearch}
              className="flex-1"
            />
            <div className="flex gap-4">
              <ReceiptLogsDateFilter
                value={dateRange}
                onChange={handleDateRangeChange}
              />

              <ExportButton reportTitle="Receipt Logs" tableRef={tableRef} />
            </div>
          </div>
        </div>

        {/* ── Table ──────────────────────────────────────────────────── */}
        <ReceiptLogsTable
          records={paginatedItems}
          currentPage={currentPage}
          pageSize={pageSize}
          tableRef={tableRef}
          onDelete={handleDelete}
          onView={setSelectedRecord}
        />

        {/* ── Pagination ─────────────────────────────────────────────── */}
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-4"
        />
      </div>

      {/* ── Receipt modal — rendered outside the card ─────────────────── */}
      {selectedRecord && (
        <PaymentHistoryReceiptModal
          record={toReceiptRecord(selectedRecord)}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </>
  );
};

export default ReceiptLogsLog;
