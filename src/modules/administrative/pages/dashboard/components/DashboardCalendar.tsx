import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type SelectedRange = {
  start?: Date;
  end?: Date;
};

type Props = {
  onRangeSelect?: (range: { start: Date; end: Date }) => void;
  className?: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function isSameDayStr(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Calendar for the admin dashboard sidebar.
 *
 * Logic mirrors the frontdesk dashboard calendar exactly:
 *  - Single-click sets range start
 *  - Second click (on a date ≥ start) sets range end and fires onRangeSelect
 *  - Third click resets to a new start
 *  - Future dates are greyed-out and unclickable
 *  - Navigation is blocked beyond the current month
 *  - Today is highlighted with a filled purple circle
 *  - Range start/end → filled purple circle (bg-primary/80)
 *  - In-range days → purple-tinted full-width span, no border-radius
 */
const DashboardCalendar = ({ onRangeSelect, className = "" }: Props) => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedRange, setSelectedRange] = useState<SelectedRange>({});

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("default", { month: "long" });

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // 42 cells — 6 rows × 7 columns
  const calendarDays = Array.from({ length: 42 }, (_, i) => {
    const day = i - firstDayOfMonth + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });

  const isCurrentMonth =
    month === today.getMonth() && year === today.getFullYear();

  // ── Predicates ──────────────────────────────────────────────────────────────

  const isFutureDate = (day: number) => new Date(year, month, day) > today;

  const isToday = (day: number) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  const isRangeStart = (day: number) => {
    if (!selectedRange.start) return false;
    return isSameDayStr(new Date(year, month, day), selectedRange.start);
  };

  const isRangeEnd = (day: number) => {
    if (!selectedRange.end) return false;
    return isSameDayStr(new Date(year, month, day), selectedRange.end);
  };

  const isInRange = (day: number) => {
    if (!selectedRange.start || !selectedRange.end) return false;
    const date = new Date(year, month, day);
    return date > selectedRange.start && date < selectedRange.end;
  };

  // ── Navigation ──────────────────────────────────────────────────────────────

  const goToPreviousMonth = () => setCurrentDate(new Date(year, month - 1, 1));

  const goToNextMonth = () => {
    if (isCurrentMonth) return; // block moving beyond present month
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // ── Date click — frontdesk range-selection logic ─────────────────────────

  const handleDateClick = (day: number) => {
    const selectedDate = new Date(year, month, day);
    if (isFutureDate(day)) return;

    if (!selectedRange.start) {
      // First click — set start
      setSelectedRange({ start: selectedDate });
      return;
    }

    if (!selectedRange.end) {
      // Second click
      if (selectedDate >= selectedRange.start) {
        // Valid end — complete the range
        const range = { start: selectedRange.start, end: selectedDate };
        setSelectedRange(range);
        onRangeSelect?.(range);
      } else {
        // Clicked before start — reset to new start
        setSelectedRange({ start: selectedDate });
      }
      return;
    }

    // Third click — reset to new start
    setSelectedRange({ start: selectedDate });
  };

  // ── Per-cell className — mirrors frontdesk exactly ──────────────────────

  const getDayClass = (day: number): string => {
    if (isFutureDate(day)) {
      return "text-gray-300 cursor-not-allowed";
    }
    if (isToday(day)) {
      return "bg-primary text-white font-semibold";
    }
    if (isRangeStart(day) || isRangeEnd(day)) {
      return "bg-primary/80 text-white font-semibold";
    }
    if (isInRange(day)) {
      // Full-width, no rounding — range band effect
      return "bg-primary/10 w-full h-6 rounded-none text-primary font-medium";
    }
    return "text-gray-500 hover:bg-gray-100 cursor-pointer";
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div
      className={`w-full rounded-2xl border border-gray-200 bg-white p-4 shadow-sm ${className}`}
    >
      {/* Header: Month Year + chevron nav */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">
          {monthName} {year}
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goToPreviousMonth}
            className="p-1 hover:bg-gray-100 rounded"
            aria-label="Previous month"
          >
            <ChevronLeft size={20} className="text-gray-500" />
          </button>
          <button
            type="button"
            onClick={goToNextMonth}
            disabled={isCurrentMonth}
            className={`p-1 rounded ${
              isCurrentMonth
                ? "opacity-30 cursor-not-allowed"
                : "hover:bg-gray-100"
            }`}
            aria-label="Next month"
          >
            <ChevronRight size={20} className="text-gray-500" />
          </button>
        </div>
      </div>

      {/* Days of week row */}
      <div className="grid grid-cols-7 text-center text-xs text-gray-400 mb-1">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="py-1 font-medium">
            {d}
          </div>
        ))}
      </div>

      {/* Date grid */}
      <div className="grid grid-cols-7 text-center text-sm font-medium py-2">
        {calendarDays.map((day, idx) =>
          day ? (
            <div
              key={idx}
              onClick={() => handleDateClick(day)}
              className={`py-2 mx-auto w-6 h-6 flex items-center justify-center rounded-full ${getDayClass(day)}`}
            >
              {day}
            </div>
          ) : (
            <div key={idx} />
          ),
        )}
      </div>
    </div>
  );
};

export default DashboardCalendar;
