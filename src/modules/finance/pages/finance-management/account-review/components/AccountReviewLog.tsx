import { useRef } from "react";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { useAccountReview } from "../hooks/useAccountReview";
import AccountReviewDateFilter from "./AccountReviewDateFilter";
import AccountReviewTable from "./AccountReviewTable";

// ─── Component ────────────────────────────────────────────────────────────────

const AccountReviewLog = () => {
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
  } = useAccountReview();

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="shrink-0 text-base font-semibold text-gray-900">
          Account Review
        </h2>

        <div className="flex flex-1 items-center justify-between">
          <LogSearchBar
            placeholder="Search with recipient name, ID or Amount"
            value={search}
            onChange={handleSearch}
            className="flex-1"
          />
          <div className="flex gap-4">
            <AccountReviewDateFilter
              value={dateRange}
              onChange={handleDateRangeChange}
            />

            <ExportButton reportTitle="Account Review" tableRef={tableRef} />
          </div>
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <AccountReviewTable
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

export default AccountReviewLog;
