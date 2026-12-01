import { useState } from "react";
import { Calendar, X } from "lucide-react";
import type { AccountReviewDateRange } from "../hooks/useAccountReview";
import AccountReviewCalendarModal from "./AccountReviewCalendarModal";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatLabel(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  value: AccountReviewDateRange | null;
  onChange: (range: AccountReviewDateRange | null) => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

const AccountReviewDateFilter = ({ value, onChange }: Props) => {
  const [modalOpen, setModalOpen] = useState(false);

  const label = value
    ? `${formatLabel(value.startDate)} - ${formatLabel(value.endDate)}`
    : "Select date range";

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  const handleApply = (range: AccountReviewDateRange) => {
    onChange(range);
    setModalOpen(false);
  };

  const handleCancel = () => {
    setModalOpen(false);
  };

  return (
    <>
      {/* ── Trigger pill ───────────────────────────────────────────────── */}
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

      {/* ── Modal ──────────────────────────────────────────────────────── */}
      {modalOpen && (
        <AccountReviewCalendarModal
          value={value}
          onApply={handleApply}
          onCancel={handleCancel}
        />
      )}
    </>
  );
};

export default AccountReviewDateFilter;
