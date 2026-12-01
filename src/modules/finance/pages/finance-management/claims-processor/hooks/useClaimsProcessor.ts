import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockClaimsProcessorRecords,
  CLAIMS_PROCESSOR_PAGE_SIZE,
  type ClaimsProcessorRecord,
} from "../data/mockClaimsProcessorRecords";

// ─── Date range type ──────────────────────────────────────────────────────────

export type ClaimsDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useClaimsProcessor() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<ClaimsDateRange | null>(null);

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<ClaimsProcessorRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockClaimsProcessorRecords.filter((rec) => {
      const matchesSearch =
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.phoneNumber.includes(q) ||
        rec.age.toString().includes(q);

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
    usePaginatedList(filtered, CLAIMS_PROCESSOR_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: ClaimsDateRange | null) => {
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
