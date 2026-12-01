import { useRef } from "react";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { CATEGORY_OPTIONS } from "../data/mockBillSummaryRecords";
import { useBillSummary } from "../hooks/useBillSummary";
import BillSummaryDateFilter from "./BillSummaryDateFilter";
import BillSummaryTable from "./BillSummaryTable";

// ─── Component ────────────────────────────────────────────────────────────────

const BillSummaryLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);

  const {
    category,
    dateRange,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleCategoryChange,
    handleDateRangeChange,
  } = useBillSummary();

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category dropdown */}
        <div className="relative shrink-0">
          <select
            value={category}
            onChange={(e) =>
              handleCategoryChange(
                e.target.value as Parameters<typeof handleCategoryChange>[0],
              )
            }
            className="appearance-none rounded-lg border border-[#D4D4D4] bg-white py-2 pl-3 pr-8 text-sm text-gray-600 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {/* Custom chevron */}
          <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
            <svg
              className="h-4 w-4 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </span>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <BillSummaryDateFilter
            value={dateRange}
            onChange={handleDateRangeChange}
          />
          <ExportButton reportTitle="Bill Summary" tableRef={tableRef} />
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <BillSummaryTable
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

export default BillSummaryLog;
