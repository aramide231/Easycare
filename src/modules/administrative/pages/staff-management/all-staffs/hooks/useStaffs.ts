import { useMemo, useState } from "react";
import { MOCK_STAFF_RECORDS } from "../data/mockStaffRecords";
import type { StaffRecord } from "../data/mockStaffRecords";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StaffDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useStaffs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState<StaffDateRange | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Filter records by search term and date range
  const filteredRecords = useMemo(() => {
    let filtered = MOCK_STAFF_RECORDS;

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (record) =>
          record.name.toLowerCase().includes(term) ||
          record.tel.includes(term),
      );
    }

    // Filter by date range (if implemented)
    if (dateRange) {
      // Date filtering logic can be added here if needed
    }

    return filtered;
  }, [searchTerm, dateRange]);

  // Paginate filtered records
  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredRecords.slice(startIndex, endIndex);
  }, [filteredRecords, currentPage]);

  // Calculate total pages
  const totalPages = Math.ceil(filteredRecords.length / pageSize);

  // Reset to page 1 when search or filter changes
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleDateRangeChange = (range: StaffDateRange | null) => {
    setDateRange(range);
    setCurrentPage(1);
  };

  return {
    searchTerm,
    dateRange,
    currentPage,
    totalPages,
    pageSize,
    paginatedRecords,
    filteredRecords,
    handleSearchChange,
    handleDateRangeChange,
    setCurrentPage,
  };
}
