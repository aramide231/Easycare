import { useState, useEffect, useMemo } from "react";
import { Search } from "lucide-react";
import TablePagination from "@/pages/nurse/shared/components/TablePagination";
import { getTotalPages } from "@/pages/nurse/shared/lib/pagination";
import type { ActiveStaff } from "../data/types";

// ─── Pagination ───────────────────────────────────────────────────────────────

const PAGE_SIZE = 9;

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  staffs: ActiveStaff[];
  saved?: boolean;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Active Staffs table — pixel-faithful to the design screenshot.
 *
 * Header: "Active Staffs" (medium weight) + search input inline beside it
 *
 * Columns: S/N | NAME | LOGIN DATE | TIME | GENDER | DEPARTMENT | ROLE
 *
 * Notable cells:
 *  - NAME: name in medium gray + phone in small muted gray below
 *  - LOGIN DATE|TIME: date in medium gray + time in small muted gray below
 *  - GENDER, DEPARTMENT, ROLE: plain text, medium gray — no badges
 *
 * Row styling: subtle background alternation, row 1 has slight gray tint
 */
const ActiveStaffsTable = ({ staffs, saved = false }: Props) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // ── Filter ────────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return staffs;
    return staffs.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.phone.toLowerCase().includes(q),
    );
  }, [staffs, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = getTotalPages(filtered.length, PAGE_SIZE);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* ── Header: title + search side-by-side ─────────────────────────── */}
      <div className="flex items-center gap-4 border-b border-gray-100 px-6 py-4">
        {/* Title */}
        <h2 className="shrink-0 text-base font-semibold text-gray-800">
          Active Staff
        </h2>

        {/* Search — icon + divider + input */}
        <div className="flex items-center rounded-lg border border-[#D4D4D4] bg-white px-3 py-2 w-full max-w-xs">
          <Search
            className="h-3.5 w-3.5 shrink-0 text-gray-400"
            strokeWidth={2}
            aria-hidden
          />
          <span className="mx-2.5 h-4 w-px shrink-0 bg-[#D4D4D4]" aria-hidden />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={saved ? "Search by name or username" : "Search with recipient name or phone number"}
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          {/* Column headers — uppercase, muted gray, small tracking */}
          <thead>
            <tr className="border-b border-gray-100">
              {[
                "S/N",
                "NAME",
                saved ? "LAST LOGIN" : "LOGIN DATE | TIME",
                ...(saved ? [] : ["GENDER"]),
                "DEPARTMENT",
                "ROLE",
              ].map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginated.length > 0 ? (
              paginated.map((staff, rowIdx) => {
                const rowNum = (currentPage - 1) * PAGE_SIZE + rowIdx + 1;
                // Row 1 has a subtle gray tint in the design
                const isFirstRow = rowIdx === 0;

                return (
                  <tr
                    key={staff.id}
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
                        {staff.name}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {staff.phone}
                      </p>
                    </td>

                    {/* LOGIN DATE | TIME */}
                    <td className="px-4 py-3.5">
                      <p className="whitespace-nowrap text-sm text-gray-700">
                        {staff.loginDate}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {staff.loginTime}
                      </p>
                    </td>

                    {/* GENDER — plain text */}
                    {!saved && <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {staff.gender}
                    </td>}

                    {/* DEPARTMENT — plain text */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {staff.department}
                    </td>

                    {/* ROLE — plain text */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {staff.role}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={saved ? 5 : 6}
                  className="py-10 text-center text-sm text-gray-400"
                >
                  No staff found{searchTerm ? ` for "${searchTerm}"` : ""}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ──────────────────────────────────────────────────── */}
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
};

export default ActiveStaffsTable;
