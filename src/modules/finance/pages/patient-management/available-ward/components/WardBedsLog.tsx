import { useRef } from "react";
import { Plus } from "lucide-react";
import TablePagination from "@finance/shared/components/TablePagination";
import { useAvailableWard } from "../hooks/useAvailableWard";
import WardBedsTable from "./WardBedsTable";

// ─── Component ────────────────────────────────────────────────────────────────

const WardBedsLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);

  const {
    search,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleSearch,
    handleEdit,
    handleDelete,
  } = useAvailableWard();

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Title + search */}
        <div className="flex items-center gap-3">
          <h2 className="shrink-0 text-base font-semibold text-gray-900">
            Available Ward Beds
          </h2>

          {/* Search */}
          <div className="flex items-center rounded-xl border border-[#D4D4D4] bg-white">
            <svg
              className="ml-3 h-4 w-4 shrink-0 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z"
              />
            </svg>
            <span className="mx-3 h-5 w-px shrink-0 bg-[#D4D4D4]" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search ward-bed name here"
              className="w-52 border-0 bg-transparent py-2.5 pr-4 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-0"
            />
          </div>
        </div>

        {/* Right buttons */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="rounded-lg border border-[#573FD1] bg-white px-4 py-2 text-sm font-medium text-[#573FD1] transition hover:bg-[#EEECFA]"
          >
            Update
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg bg-[#573FD1] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#4730b8]"
          >
            <Plus size={15} strokeWidth={2.5} />
            Add New Ward
          </button>
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <WardBedsTable
        beds={paginatedItems}
        currentPage={currentPage}
        pageSize={pageSize}
        tableRef={tableRef}
        onEdit={handleEdit}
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

export default WardBedsLog;
