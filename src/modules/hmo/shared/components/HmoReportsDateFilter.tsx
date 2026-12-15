import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";

// ─── Date range type ──────────────────────────────────────────────────────────

export type HmoDateRange = {
  startDate: Date;
  endDate: Date;
};

// ─── Preset type ──────────────────────────────────────────────────────────────

type Preset =
  | "today"
  | "yesterday"
  | "lastWeek"
  | "lastMonth"
  | "lastYear"
  | "allTime";

// ─── Preset helpers ───────────────────────────────────────────────────────────

function todayMidnight(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

function resolvePreset(preset: Preset): HmoDateRange {
  const t = todayMidnight();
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
      end.setDate(t.getDate() - t.getDay() - 1);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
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
    case "allTime":
      return { startDate: new Date(2000, 0, 1), endDate: t };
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

function buildMonthGrid(year: number, month: number): (Date | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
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
    <div className="flex w-[260px] flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-gray-900">
          {label}
        </span>
        <button
          type="button"
          onClick={onPrev}
          className="rounded p-1 text-gray-500 transition hover:bg-gray-100"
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
          className="rounded p-1 text-gray-500 transition hover:bg-gray-100"
          aria-label="Next month"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center">
        {DAYS.map((d) => (
          <span key={d} className="py-1 text-xs font-medium text-gray-400">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {cells.map((date, i) => {
          if (!date) return <span key={`empty-${i}`} />;
          const isSelected = selected ? isSameDay(date, selected) : false;
          return (
            <button
              key={date.toISOString()}
              type="button"
              onClick={() => onSelect(date)}
              className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm transition ${
                isSelected
                  ? "bg-[#573FD1] font-semibold text-white"
                  : "text-gray-800 hover:bg-[#EEECFA] hover:text-[#573FD1]"
              }`}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Calendar modal ───────────────────────────────────────────────────────────

const PRESETS: { key: Preset; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "lastWeek", label: "Last Week" },
  { key: "lastMonth", label: "Last Month" },
  { key: "lastYear", label: "Last Year" },
  { key: "allTime", label: "All Time" },
];

type ModalProps = {
  value: HmoDateRange | null;
  onApply: (range: HmoDateRange) => void;
  onCancel: () => void;
};

function CalendarModal({ value, onApply, onCancel }: ModalProps) {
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

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onCancel();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onCancel]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onCancel]);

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

  const handleApply = () => {
    if (!fromDate || !toDate) return;
    const start = fromDate <= toDate ? fromDate : toDate;
    const end = fromDate <= toDate ? toDate : fromDate;
    onApply({ startDate: start, endDate: end });
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div
        ref={modalRef}
        className="flex overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        {/* Preset sidebar */}
        <div className="flex w-32 flex-col gap-1 border-r border-gray-200 px-3 py-5">
          {PRESETS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePreset(key)}
              className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                activePreset === key
                  ? "bg-[#EEECFA] text-[#573FD1]"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Calendars + footer */}
        <div className="flex flex-col px-6 py-5">
          <div className="flex gap-0 divide-x divide-gray-200">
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
              disabled={!fromDate || !toDate}
              className="rounded-lg bg-[#573FD1] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#4730b8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ─── Label helper ─────────────────────────────────────────────────────────────

function formatLabel(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  value: HmoDateRange | null;
  onChange: (range: HmoDateRange | null) => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

const HmoReportsDateFilter = ({ value, onChange }: Props) => {
  const [modalOpen, setModalOpen] = useState(false);

  const label = value
    ? `${formatLabel(value.startDate)} - ${formatLabel(value.endDate)}`
    : "Select date range";

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className={`flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
          value
            ? "border-[#573FD1] bg-[#EEECFA] text-[#573FD1]"
            : "border-[#D4D4D4] bg-white text-gray-600 hover:border-[#573FD1] hover:text-[#573FD1]"
        }`}
      >
        <Calendar size={15} className="shrink-0" />
        <span className="whitespace-nowrap">{label}</span>
        {value && (
          <span
            role="button"
            tabIndex={0}
            onClick={handleClear}
            onKeyDown={(e) => e.key === "Enter" && handleClear(e as never)}
            className="ml-1 rounded-full p-0.5 hover:bg-[#573FD1]/10"
            aria-label="Clear date filter"
          >
            <X size={12} />
          </span>
        )}
      </button>

      {modalOpen && (
        <CalendarModal
          value={value}
          onApply={(range) => {
            onChange(range);
            setModalOpen(false);
          }}
          onCancel={() => setModalOpen(false)}
        />
      )}
    </>
  );
};

export default HmoReportsDateFilter;
