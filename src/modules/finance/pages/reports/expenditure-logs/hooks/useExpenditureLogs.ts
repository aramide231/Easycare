import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  buildMockExpenditures,
  EXPENDITURE_PAGE_SIZE,
} from "@finance/pages/dashboard/data/mockExpenditures";
import { parseLogDateTime } from "@/lib/dateTime";
import type { ReportsDateRange } from "@finance/shared/components/ReportsDateFilter";

// ─── Type alias ───────────────────────────────────────────────────────────────

export type ExpenditureLogsDateRange = ReportsDateRange;

// ─── Constants ────────────────────────────────────────────────────────────────

const EXPENDITURE_LOGS_PAGE_SIZE = EXPENDITURE_PAGE_SIZE;

// Build once at module load — same pattern as useRevenueLogs.
const ALL_ENTRIES = buildMockExpenditures();

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useExpenditureLogs() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<ExpenditureLogsDateRange | null>(
    null,
  );

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();

    return ALL_ENTRIES.filter((entry) => {
      const matchesSearch =
        !q ||
        entry.recipientName.toLowerCase().includes(q) ||
        entry.recipientId.toLowerCase().includes(q) ||
        entry.recipientPhone.includes(q) ||
        entry.narration.toLowerCase().includes(q) ||
        entry.mode.toLowerCase().includes(q) ||
        entry.staff.toLowerCase().includes(q) ||
        entry.amountPaid.toString().includes(q);

      if (dateRange) {
        const entryDate = parseLogDateTime(entry.date, entry.time);
        if (!entryDate) return false;
        entryDate.setHours(0, 0, 0, 0);
        const start = new Date(dateRange.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        return matchesSearch && entryDate >= start && entryDate <= end;
      }

      return matchesSearch;
    });
  }, [search, dateRange]);

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, EXPENDITURE_LOGS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: ExpenditureLogsDateRange | null) => {
    setDateRange(range);
    setCurrentPage(1);
  };

  return {
    search,
    dateRange,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleSearch,
    handleDateRangeChange,
  };
}
