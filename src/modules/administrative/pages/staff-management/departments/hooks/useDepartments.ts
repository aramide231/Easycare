import { useMemo, useState } from "react";
import type { ReportsDateRange } from "@finance/shared/components/ReportsDateFilter";
import { MOCK_DEPARTMENT_RECORDS } from "../data/mockDepartmentRecords";

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useDepartments() {
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState<ReportsDateRange | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 9; // Design shows 9 rows per page

  // Filter records by search term and date range
  const filteredRecords = useMemo(() => {
    let filtered = MOCK_DEPARTMENT_RECORDS;

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter((record) =>
        record.department.toLowerCase().includes(term),
      );
    }

    // Filter by date range (if implemented)
    if (dateRange) {
      // Date filtering logic can be added here if needed
      // For now, we'll just return filtered records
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

  const handleDateRangeChange = (range: ReportsDateRange | null) => {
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

// Re-export so DepartmentDateFilter can import the range type from this hook
// instead of reaching into the finance module.
export type DepartmentDateRange = ReportsDateRange;
