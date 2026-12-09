import { useRef, useState } from "react";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { useInvoiceLogs } from "../hooks/useInvoiceLogs";
import type { InvoiceLogRecord } from "../data/mockInvoiceLogRecords";
import InvoiceLogsDateFilter from "./InvoiceLogsDateFilter";
import InvoiceLogsTable from "./InvoiceLogsTable";
import InvoiceDetailModal from "./InvoiceDetailModal";

// ─── Component ────────────────────────────────────────────────────────────────

const InvoiceLogsLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);

  // selectedRecord drives the invoice modal — null = closed
  const [selectedRecord, setSelectedRecord] = useState<InvoiceLogRecord | null>(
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
  } = useInvoiceLogs();

  return (
    <>
      <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="shrink-0 text-base font-semibold text-gray-900">
            Search Invoice
          </h2>

          <div className="flex flex-1 items-center justify-between">
            <LogSearchBar
              placeholder="Search with recipient name, ID or Amount"
              value={search}
              onChange={handleSearch}
              className="flex-1"
            />
            <div className="flex gap-4">
              <InvoiceLogsDateFilter
                value={dateRange}
                onChange={handleDateRangeChange}
              />

              <ExportButton reportTitle="Invoice Logs" tableRef={tableRef} />
            </div>
          </div>
        </div>

        {/* ── Table ──────────────────────────────────────────────────── */}
        <InvoiceLogsTable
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

      {/* ── Invoice detail modal — rendered outside the card ─────────── */}
      {selectedRecord && (
        <InvoiceDetailModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </>
  );
};

export default InvoiceLogsLog;
