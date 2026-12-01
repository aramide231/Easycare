import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Calendar } from "lucide-react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import LogSearchBar from "@finance/shared/components/LogSearchBar";
import TablePagination from "@finance/shared/components/TablePagination";
import ExportButton from "@finance/shared/ExportButton";
import { formatNaira } from "../../lib/formatCurrency";
import {
  buildMockExpenditures,
  EXPENDITURE_PAGE_SIZE,
  type ExpenditureEntry,
  type ExpenditureMode,
} from "../../data/mockExpenditures";
import type { DashboardDateRange } from "../FinanceCalendar";
import { parseLogDateTime } from "@/lib/dateTime";
import NewExpenditureModal from "./NewExpenditureModal";

// Types

type Props = {
  selectedEntryId: number | null;
  onSelectEntry: (entry: ExpenditureEntry) => void;
  dateRange?: DashboardDateRange | null;
  totalExpenditureExpanded?: boolean;
  yourExpensesExpanded?: boolean;
};

// Mode badge

function ModeBadge({ mode }: { mode: ExpenditureMode }) {
  const styles =
    mode === "CASH"
      ? "border border-green-600 bg-green-50 text-green-700"
      : "border border-[#573FD1] bg-[#F3F0FD] text-[#573FD1]";

  return (
    <span
      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${styles}`}
    >
      {mode}
    </span>
  );
}

// Component

const RecentExpenditureTable = ({
  selectedEntryId,
  onSelectEntry,
  dateRange,
  totalExpenditureExpanded = false,
  yourExpensesExpanded = false,
}: Props) => {
  const allEntries = useMemo(() => buildMockExpenditures(), []);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const tableRef = useRef<HTMLTableElement>(null);

  const isAnyExpanded = totalExpenditureExpanded || yourExpensesExpanded;

  // Filter

  const filteredEntries = useMemo(() => {
    const q = search.toLowerCase().trim();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return allEntries.filter((entry) => {
      const matchesSearch =
        !q ||
        entry.recipientName.toLowerCase().includes(q) ||
        entry.amountPaid.toString().includes(q) ||
        entry.narration.toLowerCase().includes(q);

      // For "Your Expenses" expansion, filter to today only
      if (yourExpensesExpanded) {
        const entryDate = parseLogDateTime(entry.date, entry.time);
        if (!entryDate) return false;
        entryDate.setHours(0, 0, 0, 0);
        return matchesSearch && entryDate.getTime() === today.getTime();
      }

      // For date range filtering
      if (dateRange) {
        const entryDate = parseLogDateTime(entry.date, entry.time);
        if (!entryDate) return false;
        const rangeStart = new Date(dateRange.startDate);
        rangeStart.setHours(0, 0, 0, 0);
        const rangeEnd = new Date(dateRange.endDate);
        rangeEnd.setHours(23, 59, 59, 999);
        return (
          matchesSearch && entryDate >= rangeStart && entryDate <= rangeEnd
        );
      }

      return matchesSearch;
    });
  }, [allEntries, search, dateRange, yourExpensesExpanded]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filteredEntries, EXPENDITURE_PAGE_SIZE);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, dateRange?.startDate, dateRange?.endDate, setCurrentPage]);

  // Date display helper

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  const formatDateRangeLabel = () => {
    if (dateRange) {
      return `${formatDate(dateRange.startDate)} - ${formatDate(dateRange.endDate)}`;
    }
    const today = new Date();
    return `${formatDate(today)} - ${formatDate(today)}`;
  };

  return (
    <>
      <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
        {/* Header */}
        <div className="mb-4 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="shrink-0 text-base font-semibold text-gray-900">
            Recent Payments
          </h2>

          <div className="flex flex-1 items-center gap-3">
            {/* Search */}
            <LogSearchBar
              placeholder="Search with recipient name, amount or Narration"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setCurrentPage(1);
              }}
              className="flex-1"
            />

            {/* Date range button (only when totalExpenditureExpanded) */}
            {totalExpenditureExpanded && (dateRange || !dateRange) && (
              <button
                type="button"
                className="flex shrink-0 items-center gap-2 rounded-lg border border-[#573FD1] bg-[#573FD1] px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
              >
                <Calendar size={14} />
                {formatDateRangeLabel()}
              </button>
            )}

            {/* Today button (only when yourExpensesExpanded) */}
            {yourExpensesExpanded && (
              <button
                type="button"
                className="flex shrink-0 items-center gap-2 rounded-lg border border-[#573FD1] bg-[#573FD1] px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
              >
                <Calendar size={14} />
                Today
              </button>
            )}

            {/* Export button (only when any card is expanded) */}
            {isAnyExpanded && (
              <ExportButton
                reportTitle="Expenditure Report"
                tableRef={tableRef}
              />
            )}

            {/* New Expenditure button (only when NOT expanded) */}
            {!isAnyExpanded && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-[#573FD1] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4730b8]"
              >
                <Plus size={16} strokeWidth={2.5} />
                New Expenditure
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table
            ref={tableRef}
            className="w-full min-w-[1100px] text-left text-sm"
          >
            <thead className="text-xs font-medium uppercase tracking-wide text-[#A5A5A5]">
              <tr>
                <th className="px-3 py-2 w-10">SN</th>
                <th className="px-3 py-2">RECIPIENT NAME</th>
                <th className="px-3 py-2">DATE</th>
                <th className="px-3 py-2">AMOUNT PAID (N)</th>
                <th className="px-3 py-2">NARRATION</th>
                <th className="px-3 py-2">PAYMENT METHOD</th>
                <th className="px-3 py-2">STAFF NAME</th>
                <th className="px-3 py-2 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.length > 0 ? (
                paginatedItems.map((entry, index) => (
                  <tr
                    key={entry.id}
                    onClick={() => onSelectEntry(entry)}
                    className={`cursor-pointer border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                      selectedEntryId === entry.id ? "bg-[#EEECFA]/60" : ""
                    }`}
                  >
                    {/* SN */}
                    <td className="px-3 py-3.5 font-medium text-gray-900">
                      {(currentPage - 1) * pageSize + index + 1}
                    </td>

                    {/* Recipient Name + phone */}
                    <td className="px-3 py-3.5">
                      <div className="font-medium text-gray-900">
                        {entry.recipientName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {entry.recipientPhone}
                      </div>
                    </td>

                    {/* Date + time */}
                    <td className="px-3 py-3.5">
                      <div className="text-gray-900">{entry.date}</div>
                      <div className="text-xs text-gray-500">{entry.time}</div>
                    </td>

                    {/* Amount */}
                    <td className="px-3 py-3.5 font-medium text-gray-900">
                      {new Intl.NumberFormat("en-NG", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }).format(entry.amountPaid)}
                    </td>

                    {/* Narration */}
                    <td className="px-3 py-3.5 text-gray-700">
                      {entry.narration}
                    </td>

                    {/* Payment Method */}
                    <td className="px-3 py-3.5 text-gray-900">
                      {entry.mode === "CASH" ? "Cash" : "Transfer"}
                    </td>

                    {/* Staff Name */}
                    <td className="px-3 py-3.5 text-gray-900">{entry.staff}</td>

                    {/* Action */}
                    <td className="px-3 py-3.5 text-center">
                      <button
                        type="button"
                        className="rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                        aria-label="Delete entry"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-sm text-gray-400"
                  >
                    No expenditure records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-4"
        />
      </div>

      {/* New Expenditure Modal */}
      <NewExpenditureModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default RecentExpenditureTable;
