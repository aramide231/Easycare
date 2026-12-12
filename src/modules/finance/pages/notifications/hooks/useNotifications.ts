import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockNotificationRecords,
  NOTIFICATIONS_PAGE_SIZE,
  type NotificationRecord,
} from "../data/mockNotificationRecords";

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useNotifications() {
  const [search, setSearch] = useState("");

  // ── Filter ─────────────────────────────────────────────────────────────────

  const filtered = useMemo<NotificationRecord[]>(() => {
    const q = search.toLowerCase().trim();

    return mockNotificationRecords.filter(
      (rec) =>
        !q ||
        rec.patientName.toLowerCase().includes(q) ||
        rec.patientId.toLowerCase().includes(q) ||
        rec.phoneNumber.includes(q) ||
        rec.incomingType.toLowerCase().includes(q) ||
        rec.patientType.toLowerCase().includes(q) ||
        rec.senderName.toLowerCase().includes(q),
    );
  }, [search]);

  // ── Pagination ─────────────────────────────────────────────────────────────

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filtered, NOTIFICATIONS_PAGE_SIZE);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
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
  };
}
