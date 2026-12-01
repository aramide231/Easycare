import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockPreAuthorizationLogRecords,
  PRE_AUTHORIZATION_LOGS_PAGE_SIZE,
  type PreAuthorizationLogRecord,
} from "../data/mockPreAuthorizationLogRecords";

// ─── Types ────────────────────────────────────────────────────────────────────

export type PreAuthLogsDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function usePreAuthorizationLogs() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<PreAuthLogsDateRange | null>(null);

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<PreAuthorizationLogRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockPreAuthorizationLogRecords.filter((rec) => {
      const matchesSearch =
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.phoneNumber.includes(q) ||
        rec.pxType.toLowerCase().includes(q) ||
        rec.hmoName.toLowerCase().includes(q) ||
        rec.preAuthType.toLowerCase().includes(q) ||
        rec.preAuditCode.toLowerCase().includes(q) ||
        rec.staff.toLowerCase().includes(q);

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
    usePaginatedList(filtered, PRE_AUTHORIZATION_LOGS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: PreAuthLogsDateRange | null) => {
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
