import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockAccountReviewRecords,
  ACCOUNT_REVIEW_PAGE_SIZE,
  type AccountReviewRecord,
} from "../data/mockAccountReviewRecords";

export type AccountReviewDateRange = {
  startDate: Date;
  endDate: Date;
};

export function useAccountReview() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<AccountReviewDateRange | null>(
    null,
  );

  // ── Filter ───────────────────────────────────────────────────────────────

  const filtered = useMemo<AccountReviewRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockAccountReviewRecords.filter((rec) => {
      // Search: name, patient ID, phone, or amount
      const matchesSearch =
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.phoneNumber.includes(q) ||
        rec.amountPaid.toString().includes(q) ||
        rec.accumulatedTotalBill.toString().includes(q);

      // Date range filter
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

  // ── Pagination ───────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, ACCOUNT_REVIEW_PAGE_SIZE);

  // ── Handlers ─────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: AccountReviewDateRange | null) => {
    setDateRange(range);
    setCurrentPage(1);
  };

  const handleDelete = (id: number) => {
    // In a real app this would call an API mutation.
    // With mock data we surface the intent via console for now.
    console.info(`[AccountReview] delete record id=${id}`);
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
    handleDelete,
  };
}
