import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockWardBeds,
  WARD_BEDS_PAGE_SIZE,
  type WardBed,
} from "../data/mockWardBeds";

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAvailableWard() {
  const [search, setSearch] = useState("");

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<WardBed[]>(() => {
    const q = search.toLowerCase().trim();
    if (!q) return mockWardBeds;
    return mockWardBeds.filter(
      (bed) =>
        bed.wardBedName.toLowerCase().includes(q) ||
        bed.wardBedNumber.toLowerCase().includes(q),
    );
  }, [search]);

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, WARD_BEDS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleEdit = (id: number) => {
    console.info(`[AvailableWard] edit bed id=${id}`);
  };

  const handleDelete = (id: number) => {
    console.info(`[AvailableWard] delete bed id=${id}`);
  };

  return {
    search,
    filtered,
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
    pageSize,
    handleSearch,
    handleEdit,
    handleDelete,
  };
}
