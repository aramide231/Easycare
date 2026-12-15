import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockDebtorsRecords,
  DEBTORS_PAGE_SIZE,
  type DebtorRecord,
} from "../data/mockDefaultersRecords";

// ─── Date range type ──────────────────────────────────────────────────────────

export type DebtorsDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useDebtors() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DebtorsDateRange | null>(null);

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<DebtorRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockDebtorsRecords.filter((rec) => {
      const matchesSearch =
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.invoiceRef.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q) ||
        rec.status.toLowerCase().includes(q);

      if (dateRange) {
        const recDate = new Date(rec.date);
        recDate.setHours(0, 0, 0, 0);
        const start = new Date(dateRange.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        return matchesSearch && recDate >= start && recDate <= end;
      }

      return matchesSearch;
    });
  }, [search, dateRange]);

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, DEBTORS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: DebtorsDateRange | null) => {
    setDateRange(range);
    setCurrentPage(1);
  };

  return {
    search,
    dateRange,
    filtered,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleSearch,
    handleDateRangeChange,
  };
}
