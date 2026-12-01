import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockInvoiceLogRecords,
  INVOICE_LOGS_PAGE_SIZE,
  type InvoiceLogRecord,
} from "../data/mockInvoiceLogRecords";

// ─── Types ────────────────────────────────────────────────────────────────────

export type InvoiceLogsDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useInvoiceLogs() {
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<InvoiceLogsDateRange | null>(null);

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<InvoiceLogRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockInvoiceLogRecords.filter((rec) => {
      // Search: patient name, patient ID, phone, invoice number, or amount
      const matchesSearch =
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.phoneNumber.includes(q) ||
        rec.invoiceNo.includes(q) ||
        rec.amountPaid.toString().includes(q) ||
        rec.staff.toLowerCase().includes(q);

      // Date range filter — matches against the record's ISO date field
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
    usePaginatedList(filtered, INVOICE_LOGS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: InvoiceLogsDateRange | null) => {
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
