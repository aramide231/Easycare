import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AccountReviewDateRange } from "../hooks/useAccountReview";

// ─── Types ────────────────────────────────────────────────────────────────────

type Preset =
  | "today"
  | "yesterday"
  | "lastWeek"
  | "lastMonth"
  | "lastYear"
  | "allTime";

type Props = {
  value: AccountReviewDateRange | null;
  onApply: (range: AccountReviewDateRange) => void;
  onCancel: () => void;
};

// ─── Preset helpers ───────────────────────────────────────────────────────────

function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

function resolvePreset(preset: Preset): AccountReviewDateRange {
  const t = today();
  switch (preset) {
    case "today":
      return { startDate: t, endDate: t };
    case "yesterday": {
      const y = new Date(t);
      y.setDate(y.getDate() - 1);
      return { startDate: y, endDate: y };
    }
    case "lastWeek": {
      const end = new Date(t);
      end.setDate(t.getDate() - t.getDay() - 1); // last Saturday
      const start = new Date(end);
      start.setDate(end.getDate() - 6); // last Sunday
      return { startDate: start, endDate: end };
    }
    case "lastMonth": {
      const first = new Date(t.getFullYear(), t.getMonth() - 1, 1);
      return { startDate: first, endDate: endOfMonth(first) };
    }
    case "lastYear": {
      const first = new Date(t.getFullYear() - 1, 0, 1);
      const last = new Date(t.getFullYear() - 1, 11, 31);
      return { startDate: first, endDate: last };
    }
    case "allTime": {
      return { startDate: new Date(2000, 0, 1), endDate: t };
    }
  }
}

// ─── Calendar helpers ─────────────────────────────────────────────────────────

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Returns an array of Date | null representing the grid cells (nulls = leading empty slots). */
function buildMonthGrid(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

// ─── Single calendar ──────────────────────────────────────────────────────────

type CalendarProps = {
  label: string;
  year: number;
  month: number;
  selected: Date | null;
  onSelect: (date: Date) => void;
  onPrev: () => void;
  onNext: () => void;
};

function SingleCalendar({
  label,
  year,
  month,
  selected,
  onSelect,
  onPrev,
  onNext,
}: CalendarProps) {
  const cells = buildMonthGrid(year, month);

  return (
    <div className="flex flex-col gap-3 w-[260px]">
      {/* Month navigation */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-gray-900 mr-1">
          {label}
        </span>
        <button
          type="button"
          onClick={onPrev}
          className="p-1 rounded hover:bg-gray-100 text-gray-500 transition"
          aria-label="Previous month"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="flex-1 text-center text-sm font-bold text-gray-900">
          {MONTHS[month]} {year}
        </span>
        <button
          type="button"
          onClick={onNext}
          className="p-1 rounded hover:bg-gray-100 text-gray-500 transition"
          aria-label="Next month"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 text-center">
        {DAYS.map((d) => (
          <span key={d} className="text-xs font-medium text-gray-400 py-1">
            {d}
          </span>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 text-center gap-y-1">
        {cells.map((date, i) => {
          if (!date) {
            return <span key={`empty-${i}`} />;
          }
          const isSelected = selected ? isSameDay(date, selected) : false;
          return (
            <button
              key={date.toISOString()}
              type="button"
              onClick={() => onSelect(date)}
              className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm transition
                ${
                  isSelected
                    ? "bg-[#573FD1] text-white font-semibold"
                    : "text-gray-800 hover:bg-[#EEECFA] hover:text-[#573FD1]"
                }
              `}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Preset labels ────────────────────────────────────────────────────────────

const PRESETS: { key: Preset; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "lastWeek", label: "Last Week" },
  { key: "lastMonth", label: "Last Month" },
  { key: "lastYear", label: "Last Year" },
  { key: "allTime", label: "All Time" },
];

// ─── Modal ────────────────────────────────────────────────────────────────────

const AccountReviewCalendarModal = ({ value, onApply, onCancel }: Props) => {
  // ── Derive initial month state from current value or today ────────────────
  const initFrom = value?.startDate ?? new Date();
  const initTo = value?.endDate ?? new Date();

  const [fromYear, setFromYear] = useState(initFrom.getFullYear());
  const [fromMonth, setFromMonth] = useState(initFrom.getMonth());
  const [toYear, setToYear] = useState(initTo.getFullYear());
  const [toMonth, setToMonth] = useState(initTo.getMonth());

  const [fromDate, setFromDate] = useState<Date | null>(
    value?.startDate ?? null,
  );
  const [toDate, setToDate] = useState<Date | null>(value?.endDate ?? null);

  const [activePreset, setActivePreset] = useState<Preset | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);

  // ── Close on backdrop click ────────────────────────────────────────────────
  useEffect(() => {
    function handlePointerDown(e: PointerEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onCancel();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onCancel]);

  // ── Close on Escape ───────────────────────────────────────────────────────
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onCancel]);

  // ── Month navigation helpers ──────────────────────────────────────────────
  const moveFrom = (delta: number) => {
    const d = new Date(fromYear, fromMonth + delta, 1);
    setFromYear(d.getFullYear());
    setFromMonth(d.getMonth());
  };

  const moveTo = (delta: number) => {
    const d = new Date(toYear, toMonth + delta, 1);
    setToYear(d.getFullYear());
    setToMonth(d.getMonth());
  };

  // ── Preset selection ──────────────────────────────────────────────────────
  const handlePreset = (preset: Preset) => {
    setActivePreset(preset);
    const range = resolvePreset(preset);
    setFromDate(range.startDate);
    setToDate(range.endDate);
    setFromYear(range.startDate.getFullYear());
    setFromMonth(range.startDate.getMonth());
    setToYear(range.endDate.getFullYear());
    setToMonth(range.endDate.getMonth());
  };

  // ── Apply ─────────────────────────────────────────────────────────────────
  const handleApply = () => {
    if (!fromDate || !toDate) return;
    const start = fromDate <= toDate ? fromDate : toDate;
    const end = fromDate <= toDate ? toDate : fromDate;
    onApply({ startDate: start, endDate: end });
  };

  const canApply = fromDate !== null && toDate !== null;

  return (
    // ── Backdrop ─────────────────────────────────────────────────────────────
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      {/* ── Modal panel ──────────────────────────────────────────────────── */}
      <div
        ref={modalRef}
        className="flex overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* ── Left: preset sidebar ─────────────────────────────────────── */}
        <div className="flex w-32 flex-col gap-1 border-r border-gray-200 px-3 py-5">
          {PRESETS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePreset(key)}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition
                ${
                  activePreset === key
                    ? "bg-[#EEECFA] text-[#573FD1]"
                    : "text-gray-700 hover:bg-gray-100"
                }
              `}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Right: calendars + footer ─────────────────────────────────── */}
        <div className="flex flex-col px-6 py-5">
          <div className="flex gap-0 divide-x divide-gray-200">
            {/* From calendar */}
            <div className="pr-8">
              <SingleCalendar
                label="From:"
                year={fromYear}
                month={fromMonth}
                selected={fromDate}
                onSelect={(d) => {
                  setFromDate(d);
                  setActivePreset(null);
                }}
                onPrev={() => moveFrom(-1)}
                onNext={() => moveFrom(1)}
              />
            </div>

            {/* To calendar */}
            <div className="pl-8">
              <SingleCalendar
                label="To:"
                year={toYear}
                month={toMonth}
                selected={toDate}
                onSelect={(d) => {
                  setToDate(d);
                  setActivePreset(null);
                }}
                onPrev={() => moveTo(-1)}
                onNext={() => moveTo(1)}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="mt-5 flex items-center justify-end gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-[#573FD1] px-5 py-2 text-sm font-medium text-[#573FD1] transition hover:bg-[#EEECFA]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={!canApply}
              className="rounded-lg bg-[#573FD1] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#4730b8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountReviewCalendarModal;
