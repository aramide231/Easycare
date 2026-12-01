import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import { useNotifications } from "../hooks/useNotifications";
import NotificationsTable from "./NotificationsTable";

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationsLog = () => {
  const {
    search,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleSearch,
    handleDelete,
  } = useNotifications();

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="shrink-0 text-base font-semibold text-gray-900">
          Notification
        </h2>

        <div className="flex flex-1 items-center gap-2">
          <LogSearchBar
            placeholder="Search with recipient name, amount or Narration"
            value={search}
            onChange={handleSearch}
            className="flex-1"
          />
        </div>
      </div>

      {/* ── Table ────────────────────────────────────────────────────── */}
      <NotificationsTable
        records={paginatedItems}
        currentPage={currentPage}
        pageSize={pageSize}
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

export default NotificationsLog;
