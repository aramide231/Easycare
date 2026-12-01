import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockReceiptLogRecords,
  RECEIPT_LOGS_PAGE_SIZE,
  type ReceiptLogRecord,
} from "../data/mockReceiptLogRecords";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ReceiptLogsDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useReceiptLogs() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<ReceiptLogsDateRange | null>(null);
  // Local delete state — holds IDs removed from the visible list
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<ReceiptLogRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockReceiptLogRecords.filter((rec) => {
      // Exclude soft-deleted rows
      if (deletedIds.has(rec.id)) return false;

      // Search: name, patient ID, phone, treatment guide, amounts, staff
      const matchesSearch =
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.phoneNumber.includes(q) ||
        rec.treatmentGuide.toLowerCase().includes(q) ||
        rec.accumulatedTotalBill.toString().includes(q) ||
        rec.amountPaid.toString().includes(q) ||
        rec.staff.toLowerCase().includes(q);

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
  }, [search, dateRange, deletedIds]);

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, RECEIPT_LOGS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: ReceiptLogsDateRange | null) => {
    setDateRange(range);
    setCurrentPage(1);
  };

  const handleDelete = (id: number) => {
    setDeletedIds((prev) => new Set(prev).add(id));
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
