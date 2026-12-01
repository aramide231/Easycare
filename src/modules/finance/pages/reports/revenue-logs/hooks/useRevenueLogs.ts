import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { parseLogDateTime } from "@/lib/dateTime";
import {
  buildMockRecentPayments,
  FINANCE_PAGE_SIZE,
} from "@finance/pages/dashboard/data/mockRecentPayments";
import type { ReportsDateRange } from "@finance/shared/components/ReportsDateFilter";

// ─── Constants ────────────────────────────────────────────────────────────────

const REVENUE_LOGS_PAGE_SIZE = FINANCE_PAGE_SIZE;

// Build once at module load — same behaviour as the dashboard useMemo([]).
const ALL_PAYMENTS = buildMockRecentPayments();

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useRevenueLogs() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<ReportsDateRange | null>(null);

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();

    return ALL_PAYMENTS.filter((p) => {
      const matchesSearch =
        !q ||
        p.patientName.toLowerCase().includes(q) ||
        p.patientId.toLowerCase().includes(q) ||
        p.phoneNumber.includes(q) ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.paymentDesc.toLowerCase().includes(q) ||
        p.rxGuide.toLowerCase().includes(q) ||
        p.paymentMode.toLowerCase().includes(q) ||
        p.staff.toLowerCase().includes(q) ||
        p.amountPaid.toString().includes(q);

      if (dateRange) {
        const paymentDate = parseLogDateTime(p.regDate, p.regTime);
        if (!paymentDate) return false;
        paymentDate.setHours(0, 0, 0, 0);
        const start = new Date(dateRange.startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(dateRange.endDate);
        end.setHours(23, 59, 59, 999);
        return matchesSearch && paymentDate >= start && paymentDate <= end;
      }

      return matchesSearch;
    });
  }, [search, dateRange]);

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, REVENUE_LOGS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: ReportsDateRange | null) => {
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
