import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockPaymentHistoryLogRecords,
  PAYMENT_HISTORY_LOGS_PAGE_SIZE,
  type PaymentHistoryLogRecord,
} from "../data/mockPaymentHistoryLogRecords";

// ─── Types ────────────────────────────────────────────────────────────────────

export type PaymentHistoryLogsDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function usePaymentHistoryLogs() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<PaymentHistoryLogsDateRange | null>(null);

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<PaymentHistoryLogRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockPaymentHistoryLogRecords.filter((rec) => {
      // Search: name, patient ID, phone, patient type, payment type, amount
      const matchesSearch =
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.phoneNumber.includes(q) ||
        rec.patientType.toLowerCase().includes(q) ||
        rec.paymentType.toLowerCase().includes(q) ||
        rec.amount.toString().includes(q);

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

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, PAYMENT_HISTORY_LOGS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: PaymentHistoryLogsDateRange | null) => {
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
