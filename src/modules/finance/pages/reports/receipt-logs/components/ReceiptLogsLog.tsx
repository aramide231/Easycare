import { useRef } from "react";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { useReceiptLogs } from "../hooks/useReceiptLogs";
import ReceiptLogsDateFilter from "./ReceiptLogsDateFilter";
import ReceiptLogsTable from "./ReceiptLogsTable";

// ─── Component ────────────────────────────────────────────────────────────────

const ReceiptLogsLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);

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
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="shrink-0 text-base font-semibold text-gray-900">
          Search Accounts
        </h2>

        <div className="flex flex-1 items-center gap-2">
          <LogSearchBar
            placeholder="Search with recipient name, ID or Amount"
            value={search}
            onChange={handleSearch}
            className="flex-1"
          />

          <ReceiptLogsDateFilter
            value={dateRange}
            onChange={handleDateRangeChange}
          />

          <ExportButton reportTitle="Receipt Logs" tableRef={tableRef} />
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <ReceiptLogsTable
        records={paginatedItems}
        currentPage={currentPage}
        pageSize={pageSize}
        tableRef={tableRef}
        onDelete={handleDelete}
      />

      {/* ── Pagination ───────────────────────────────────────────────── */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        className="mt-4"
      />
    </div>
  );
};

export default ReceiptLogsLog;
