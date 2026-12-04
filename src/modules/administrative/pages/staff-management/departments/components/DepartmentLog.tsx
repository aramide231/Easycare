import { useRef } from "react";
import { Search } from "lucide-react";
import ReportsDateFilter from "@finance/shared/components/ReportsDateFilter";
import ExportButton from "@finance/shared/ExportButton";
import TablePagination from "@administrative/shared/components/TablePagination";
import { useDepartments } from "../hooks/useDepartments";
import DepartmentTable from "./DepartmentTable";

// ─── Component ────────────────────────────────────────────────────────────────

const DepartmentLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);

  const {
    searchTerm,
    dateRange,
    currentPage,
    totalPages,
    pageSize,
    paginatedRecords,
    handleSearchChange,
    handleDateRangeChange,
    setCurrentPage,
  } = useDepartments();

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4 border-b border-gray-100 px-6 py-4">
        {/* Title */}
        <h2 className="shrink-0 text-base font-semibold text-gray-800">
          Department
        </h2>

        {/* Search — icon + divider + input */}
        <div className="flex items-center rounded-lg border border-[#D4D4D4] bg-white px-3 py-2 w-full max-w-xs">
          <Search
            className="h-3.5 w-3.5 shrink-0 text-gray-400"
            strokeWidth={2}
            aria-hidden
          />
          <span className="mx-2.5 h-4 w-px shrink-0 bg-[#D4D4D4]" aria-hidden />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search with department name"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-0"
          />
        </div>

        {/* Spacer — pushes date filter + export to the right */}
        <div className="flex-1" />

        {/* Date range filter */}
        <ReportsDateFilter value={dateRange} onChange={handleDateRangeChange} />

        {/* Export button */}
        <ExportButton reportTitle="Department Report" tableRef={tableRef} />
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <DepartmentTable
          records={paginatedRecords}
          currentPage={currentPage}
          pageSize={pageSize}
          tableRef={tableRef}
        />
      </div>

      {/* ── Pagination ───────────────────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="border-t border-gray-100 px-4 py-3">
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default DepartmentLog;
