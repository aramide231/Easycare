import { useRef, useState } from "react";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { usePaymentHistoryLogs } from "../hooks/usePaymentHistoryLogs";
import type { PaymentHistoryLogRecord } from "../data/mockPaymentHistoryLogRecords";
import PaymentHistoryLogsDateFilter from "./PaymentHistoryLogsDateFilter";
import PaymentHistoryLogsTable from "./PaymentHistoryLogsTable";
import PaymentHistoryReceiptModal from "./PaymentHistoryReceiptModal";

// ─── Component ────────────────────────────────────────────────────────────────

const PaymentHistoryLogsLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);

  // Selected record drives the receipt modal — null means modal is closed
  const [selectedRecord, setSelectedRecord] =
    useState<PaymentHistoryLogRecord | null>(null);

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
  } = usePaymentHistoryLogs();

  return (
    <>
      <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="shrink-0 text-base font-semibold text-gray-900">
            Search Payment History
          </h2>

          <div className="flex flex-1 items-center justify-between">
            <LogSearchBar
              placeholder="Search with recipient name, ID or Amount"
              value={search}
              onChange={handleSearch}
              className="flex-1"
            />
            <div className="flex gap-4">
              <PaymentHistoryLogsDateFilter
                value={dateRange}
                onChange={handleDateRangeChange}
              />

              <ExportButton
                reportTitle="Payment History Logs"
                tableRef={tableRef}
              />
            </div>
          </div>
        </div>

        {/* ── Table ──────────────────────────────────────────────────── */}
        <PaymentHistoryLogsTable
          records={paginatedItems}
          currentPage={currentPage}
          pageSize={pageSize}
          tableRef={tableRef}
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

      {/* ── Receipt modal — rendered outside the card so it overlays the full page */}
      {selectedRecord && (
        <PaymentHistoryReceiptModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </>
  );
};

export default PaymentHistoryLogsLog;
