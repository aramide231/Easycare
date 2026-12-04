import { useState, useEffect, useMemo, forwardRef } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import TablePagination from "@/pages/nurse/shared/components/TablePagination";
import { getTotalPages } from "@/pages/nurse/shared/lib/pagination";
import type { AttendanceRecord } from "../data/types";
import type { ReportsDateRange } from "@finance/shared/components/ReportsDateFilter";

// ─── Constants ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Derives an array of day numbers (1-based) that fall within the given date range.
 * Caps at 15 days to match the design screenshot column layout.
 */
function getDayColumns(range: ReportsDateRange | null): number[] {
  if (!range) {
    // Default: days 1–15
    return Array.from({ length: 15 }, (_, i) => i + 1);
  }

  const { startDate, endDate } = range;
  const start = startDate <= endDate ? startDate : endDate;
  const end = startDate <= endDate ? endDate : startDate;

  const days: number[] = [];
  const cursor = new Date(start);

  while (cursor <= end && days.length < 15) {
    days.push(cursor.getDate());
    cursor.setDate(cursor.getDate() + 1);
  }

  return days;
}

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: AttendanceRecord[];
  dateRange: ReportsDateRange | null;
  searchTerm: string;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Attendance table — pixel-faithful to the design screenshot.
 *
 * Columns: S/N | NAME (name + phone below) | day 1 … day N (up to 15)
 *
 * Each day cell shows:
 *  - Green filled CheckCircle  → present  (attendance[day] === true)
 *  - Red   filled XCircle      → absent   (attendance[day] === false)
 *  - Empty dash                → day not in record
 *
 * Row styling: row 1 has slight gray tint, others white.
 * Table ref is forwarded so the parent can pass it to ExportButton.
 */
const AttendanceTable = forwardRef<HTMLTableElement, Props>(
  ({ records, dateRange, searchTerm }, ref) => {
    const [currentPage, setCurrentPage] = useState(1);

    // ── Day columns derived from date range ─────────────────────────────────

    const dayColumns = useMemo(() => getDayColumns(dateRange), [dateRange]);

    // ── Filter by search term ───────────────────────────────────────────────

    const filtered = useMemo(() => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) return records;
      return records.filter(
        (r) =>
          r.name.toLowerCase().includes(q) || r.phone.toLowerCase().includes(q),
      );
    }, [records, searchTerm]);

    // Reset to page 1 on filter or date range change
    useEffect(() => {
      setCurrentPage(1);
    }, [searchTerm, dateRange]);

    const totalPages = getTotalPages(filtered.length, PAGE_SIZE);

    useEffect(() => {
      if (totalPages > 0 && currentPage > totalPages) {
        setCurrentPage(totalPages);
      }
    }, [totalPages, currentPage]);

    const paginated = useMemo(() => {
      const start = (currentPage - 1) * PAGE_SIZE;
      return filtered.slice(start, start + PAGE_SIZE);
    }, [filtered, currentPage]);

    // ── Render ──────────────────────────────────────────────────────────────

    return (
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* ── Table ─────────────────────────────────────────────────────── */}
        <div className="overflow-x-auto">
          <table ref={ref} className="min-w-full text-sm">
            {/* Column headers */}
            <thead>
              <tr className="border-b border-gray-100">
                {/* S/N */}
                <th className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
                  S/N
                </th>

                {/* NAME */}
                <th className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
                  NAME
                </th>

                {/* Day columns */}
                {dayColumns.map((day) => (
                  <th
                    key={day}
                    className="whitespace-nowrap px-3 py-3 text-center text-[11px] font-medium uppercase tracking-wider text-gray-400"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {paginated.length > 0 ? (
                paginated.map((record, rowIdx) => {
                  const rowNum = (currentPage - 1) * PAGE_SIZE + rowIdx + 1;
                  const isFirstRow = rowIdx === 0;

                  return (
                    <tr
                      key={record.id}
                      className={`border-b border-gray-100 last:border-0 transition-colors hover:bg-gray-50/60 ${
                        isFirstRow ? "bg-gray-50/40" : "bg-white"
                      }`}
                    >
                      {/* S/N */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-500">
                        {rowNum}
                      </td>

                      {/* NAME — name + phone */}
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-medium text-gray-700">
                          {record.name}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-400">
                          {record.phone}
                        </p>
                      </td>

                      {/* Day cells */}
                      {dayColumns.map((day) => {
                        const present = record.attendance[day];
                        return (
                          <td key={day} className="px-3 py-3.5 text-center">
                            {present === true ? (
                              <CheckCircle
                                className="mx-auto h-5 w-5 text-green-500"
                                strokeWidth={2}
                                aria-label="Present"
                              />
                            ) : present === false ? (
                              <XCircle
                                className="mx-auto h-5 w-5 text-red-500"
                                strokeWidth={2}
                                aria-label="Absent"
                              />
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={2 + dayColumns.length}
                    className="py-10 text-center text-sm text-gray-400"
                  >
                    No records found
                    {searchTerm ? ` for "${searchTerm}"` : ""}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ─────────────────────────────────────────────────── */}
        {totalPages > 1 && (
          <div className="border-t border-gray-100 px-4 py-3">
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    );
  },
);

AttendanceTable.displayName = "AttendanceTable";

export default AttendanceTable;
