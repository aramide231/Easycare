import { useMemo, useState } from "react";
import {
  MOCK_ROLE_PERMISSION_RECORDS,
  MOCK_ACCOUNT_DELETION_RECORDS,
} from "../data/mockPermissionRecords";

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useRolePermissions() {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const records = MOCK_ROLE_PERMISSION_RECORDS;

  // Paginate records
  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return records.slice(startIndex, endIndex);
  }, [records, currentPage]);

  // Calculate total pages
  const totalPages = Math.ceil(records.length / pageSize);

  return {
    currentPage,
    totalPages,
    pageSize,
    paginatedRecords,
    setCurrentPage,
  };
}

export function useAccountDeletions() {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const records = MOCK_ACCOUNT_DELETION_RECORDS;

  // Paginate records
  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return records.slice(startIndex, endIndex);
  }, [records, currentPage]);

  // Calculate total pages
  const totalPages = Math.ceil(records.length / pageSize);

  return {
    currentPage,
    totalPages,
    pageSize,
    paginatedRecords,
    setCurrentPage,
  };
}
