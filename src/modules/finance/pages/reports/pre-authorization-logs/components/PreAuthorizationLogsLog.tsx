import { useRef } from "react";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { usePreAuthorizationLogs } from "../hooks/usePreAuthorizationLogs";
import PreAuthorizationLogsDateFilter from "./PreAuthorizationLogsDateFilter";
import PreAuthorizationLogsTable from "./PreAuthorizationLogsTable";

// ─── Component ────────────────────────────────────────────────────────────────

const PreAuthorizationLogsLog = () => {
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
  } = usePreAuthorizationLogs();

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="shrink-0 text-base font-semibold text-gray-900">
          Search Pre Authorization Code
        </h2>

        <div className="flex flex-1 items-center justify-between">
          <LogSearchBar
            placeholder="Search with recipient name, ID or phone number"
            value={search}
            onChange={handleSearch}
            className="flex-1"
          />
          <div className="flex gap-4">
            <PreAuthorizationLogsDateFilter
              value={dateRange}
              onChange={handleDateRangeChange}
            />

            <ExportButton
              reportTitle="Pre-Authorization Logs"
              tableRef={tableRef}
            />
          </div>
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <PreAuthorizationLogsTable
        records={paginatedItems}
        currentPage={currentPage}
        pageSize={pageSize}
        tableRef={tableRef}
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

export default PreAuthorizationLogsLog;
