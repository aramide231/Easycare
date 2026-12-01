import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockBillSummaryRecords,
  BILL_SUMMARY_PAGE_SIZE,
  type BillSummaryRecord,
  type PatientCategory,
} from "../data/mockBillSummaryRecords";

// ─── Date range type (self-contained — mirrors the account-review shape) ──────

export type BillSummaryDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useBillSummary() {
  const [category, setCategory] = useState<PatientCategory | "">("");
  const [dateRange, setDateRange] = useState<BillSummaryDateRange | null>(null);

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<BillSummaryRecord[]>(() => {
    return mockBillSummaryRecords.filter((rec) => {
      const matchesCategory = category === "" || rec.category === category;
      return matchesCategory;
    });
  }, [category]);

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, BILL_SUMMARY_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleCategoryChange = (value: PatientCategory | "") => {
    setCategory(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: BillSummaryDateRange | null) => {
    setDateRange(range);
    setCurrentPage(1);
  };

  return {
    category,
    dateRange,
    filtered,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleCategoryChange,
    handleDateRangeChange,
  };
}
