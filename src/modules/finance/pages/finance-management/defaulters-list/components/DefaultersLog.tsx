import { useRef } from "react";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { useDebtors } from "../hooks/useDebtors";
import DebtorsDateFilter from "./DebtorsDateFilter";
import DebtorsTable from "./DebtorsTable";

// ─── Component ────────────────────────────────────────────────────────────────

const DefaultersLog = () => {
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
  } = useDebtors();

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="shrink-0 text-base font-semibold text-gray-900">
          Debtors
        </h2>

        <div className="flex flex-1 items-center justify-between gap-3">
          <LogSearchBar
            placeholder="Search by name, invoice ref, category or status"
            value={search}
            onChange={handleSearch}
            className="flex-1"
          />

          <div className="flex gap-3">
            <DebtorsDateFilter
              value={dateRange}
              onChange={handleDateRangeChange}
            />

            <ExportButton reportTitle="Debtors" tableRef={tableRef} />
          </div>
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <DebtorsTable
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

export default DefaultersLog;
