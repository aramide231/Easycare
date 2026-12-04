import { useRef, useState } from "react";
import { Search } from "lucide-react";
import ReportsDateFilter, {
  type ReportsDateRange,
} from "@finance/shared/components/ReportsDateFilter";
import ExportButton from "@finance/shared/ExportButton";
import { ATTENDANCE_RECORDS } from "./data/mockAttendance";
import AttendanceTable from "./components/AttendanceTable";

// ─── Default date range: last 15 days ────────────────────────────────────────

function defaultDateRange(): ReportsDateRange {
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(end.getDate() - 14); // today + 14 days back = 15 days total
  return { startDate: start, endDate: end };
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Attendance page — composes:
 *   - Page title "Attendance"
 *   - Inline search bar (name / phone)
 *   - ReportsDateFilter pill (purple, dual-calendar modal)
 *   - ExportButton (purple, Share2 icon, OTP-gated XLSX export)
 *   - AttendanceTable (day columns derived from selected range)
 */
const AttendancePage = () => {
  const tableRef = useRef<HTMLTableElement>(null);

  const [searchTerm, setSearchTerm]   = useState("");
  const [dateRange, setDateRange]     = useState<ReportsDateRange | null>(
    defaultDateRange,
  );

  return (
    <div className="flex flex-col gap-5 p-6">
      {/* ── Header row: title + search + date filter + export ─────────── */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Title */}
        <h1 className="shrink-0 text-lg font-semibold text-gray-900">
          Attendance
        </h1>

        {/* Search bar */}
        <div className="flex flex-1 items-center rounded-lg border border-[#D4D4D4] bg-white px-3 py-2 min-w-[200px] max-w-sm">
          <Search
            className="h-3.5 w-3.5 shrink-0 text-gray-400"
            strokeWidth={2}
            aria-hidden
          />
          <span
            className="mx-2.5 h-4 w-px shrink-0 bg-[#D4D4D4]"
            aria-hidden
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search with staff name or phone number"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-0"
          />
        </div>

        {/* Spacer — pushes date filter + export to the right */}
        <div className="flex-1" />

        {/* Date range filter */}
        <ReportsDateFilter value={dateRange} onChange={setDateRange} />

        {/* Export button */}
        <ExportButton reportTitle="Attendance" tableRef={tableRef} />
      </div>

      {/* ── Table ─────────────────────────────────────────────────────── */}
      <AttendanceTable
        ref={tableRef}
        records={ATTENDANCE_RECORDS}
        dateRange={dateRange}
        searchTerm={searchTerm}
      />
    </div>
  );
};

export default AttendancePage;
