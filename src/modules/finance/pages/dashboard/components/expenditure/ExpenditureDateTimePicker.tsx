import { useEffect, useRef, useState } from "react";
import { CalendarClock, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  value: Date | null;
  onChange: (date: Date) => void;
  label?: string;
  placeholder?: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function padTwo(n: number) {
  return String(n).padStart(2, "0");
}

function clampHour(val: string): string {
  const n = parseInt(val, 10);
  if (isNaN(n)) return "01";
  return padTwo(Math.min(12, Math.max(1, n)));
}

function clampMinute(val: string): string {
  const n = parseInt(val, 10);
  if (isNaN(n)) return "00";
  return padTwo(Math.min(59, Math.max(0, n)));
}

// ─── Popup: calendar left | time right ────────────────────────────────────────

type CalendarProps = {
  initialDate: Date;
  onConfirm: (date: Date) => void;
  onCancel: () => void;
};

function CalendarPopup({ initialDate, onConfirm, onCancel }: CalendarProps) {
  const base = initialDate ?? new Date();
  const [viewDate, setViewDate] = useState(
    new Date(base.getFullYear(), base.getMonth(), 1),
  );
  const [selectedDay, setSelectedDay] = useState<number>(base.getDate());
  const [hour, setHour] = useState(padTwo(base.getHours() % 12 || 12));
  const [minute, setMinute] = useState(padTwo(base.getMinutes()));
  const [meridiem, setMeridiem] = useState<"AM" | "PM">(
    base.getHours() >= 12 ? "PM" : "AM",
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleString("default", { month: "long" });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const today = new Date();

  const calendarCells = Array.from({ length: 42 }, (_, i) => {
    const day = i - firstDayOfMonth + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });

  const isToday = (day: number) =>
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear();

  const handleConfirm = () => {
    let h = parseInt(hour, 10);
    const m = parseInt(minute, 10);
    if (meridiem === "PM" && h < 12) h += 12;
    if (meridiem === "AM" && h === 12) h = 0;
    onConfirm(new Date(year, month, selectedDay, h, m));
  };

  return (
    <div className="flex w-max rounded-2xl border border-gray-200 bg-white shadow-2xl">
      {/* ── LEFT — calendar grid ──────────────────────────────────────────── */}
      <div className="w-[260px] p-4">
        {/* Month nav */}
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-900">
            {monthName}{" "}
            <span className="font-normal text-gray-500">{year}</span>
          </span>
          <div className="flex gap-0.5">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Day-of-week headers */}
        <div className="mb-0.5 grid grid-cols-7 text-center text-[10px] font-medium text-gray-400">
          {DAYS.map((d) => (
            <div key={d} className="py-0.5">
              {d}
            </div>
          ))}
        </div>

        {/* Date cells */}
        <div className="grid grid-cols-7 text-center text-sm">
          {calendarCells.map((day, idx) =>
            day ? (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition ${
                  day === selectedDay
                    ? "bg-[#573FD1] text-white shadow-sm"
                    : isToday(day)
                      ? "font-bold text-[#573FD1] hover:bg-gray-100"
                      : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {day}
              </button>
            ) : (
              <div key={idx} className="h-8" />
            ),
          )}
        </div>
      </div>

      {/* ── Vertical divider ─────────────────────────────────────────────── */}
      <div className="my-4 w-px bg-gray-100" />

      {/* ── RIGHT — time picker + actions ────────────────────────────────── */}
      <div className="flex w-[160px] flex-col justify-between p-4">
        {/* Time section */}
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Time
          </p>

          {/* Hour + Minute */}
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={hour}
              onChange={(e) => setHour(e.target.value.replace(/\D/g, ""))}
              onBlur={(e) => setHour(clampHour(e.target.value))}
              className="h-10 w-full flex-1 rounded-lg border border-gray-300 text-center text-sm font-bold text-gray-800 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
            />
            <span className="text-lg font-bold text-gray-400">:</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={minute}
              onChange={(e) => setMinute(e.target.value.replace(/\D/g, ""))}
              onBlur={(e) => setMinute(clampMinute(e.target.value))}
              className="h-10 w-full flex-1 rounded-lg border border-gray-300 text-center text-sm font-bold text-gray-800 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
            />
          </div>

          {/* AM / PM toggle */}
          <div className="mt-2.5 flex overflow-hidden rounded-lg border border-gray-300">
            {(["AM", "PM"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMeridiem(m)}
                className={`flex-1 py-2 text-xs font-semibold transition ${
                  meridiem === m
                    ? "bg-[#573FD1] text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Selected datetime preview */}
          <p className="mt-3 text-center text-[11px] font-medium text-[#573FD1]">
            {padTwo(selectedDay)}-{padTwo(month + 1)}-{year}
            <br />
            {hour}:{minute} {meridiem}
          </p>
        </div>

        {/* Cancel / Confirm */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-xl bg-[#573FD1] py-2 text-xs font-semibold text-white transition hover:bg-[#4a35b8]"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#573FD1] py-2 text-xs font-semibold text-[#573FD1] transition hover:bg-purple-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Trigger + smart popup positioning ───────────────────────────────────────

const ExpenditureDateTimePicker = ({
  value,
  onChange,
  label = "Date & Time",
  placeholder = "25-03-2025 / 01:30 PM.",
}: Props) => {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Decide whether to open upward based on available space below
  const checkDirection = () => {
    if (!triggerRef.current) return;
    const { bottom } = triggerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    // Popup is roughly 300px tall — open upward if less than 320px below
    setOpenUpward(viewportHeight - bottom < 320);
  };

  const handleOpen = () => {
    checkDirection();
    setOpen((p) => !p);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const displayLabel = value
    ? format(value, "dd-MM-yyyy / hh:mm aa").toUpperCase()
    : "";

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>

      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        className={`flex h-[45px] w-full items-center justify-between rounded-[8px] border-[0.5px] border-black bg-[#FAFAFA] px-3 text-sm transition focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1] ${
          value ? "text-gray-900" : "text-gray-400"
        }`}
      >
        <span>{value ? displayLabel : placeholder}</span>
        <CalendarClock className="h-5 w-5 shrink-0 text-gray-400" />
      </button>

      {/* Popup: opens upward or downward based on available space */}
      {open && (
        <div
          className={`absolute left-0 z-[70] ${
            openUpward ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"
          }`}
        >
          <CalendarPopup
            initialDate={value ?? new Date()}
            onConfirm={(dt) => {
              onChange(dt);
              setOpen(false);
            }}
            onCancel={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
};

export default ExpenditureDateTimePicker;
