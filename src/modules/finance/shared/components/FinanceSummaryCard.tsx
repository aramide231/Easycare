import { useState, type ReactNode } from "react";
import { Eye, EyeOff, ReceiptText } from "lucide-react";
import { splitNaira } from "@finance/pages/dashboard/lib/formatCurrency";
import cardPattern from "@finance/assets/image/dashboard-card-pattern.png";
import notificationPattern from "@finance/assets/image/dashboard-card-pattern-notification.png";

// ─── Dark summary card (revenue / expenditure / earnings) ───────────────────

type FinanceSummaryCardProps = {
  title: string;
  amount: number;
  icon: ReactNode;
  /** Initial visibility of the amount (masked until revealed). */
  defaultVisible?: boolean;
  /** Rendered as the "History ›" button. Omit to hide the button. */
  onHistoryClick?: () => void;
  onClick?: () => void;
  active?: boolean;
};

/**
 * Shared dark navy summary card used by the Revenue and Expenditure chart
 * dashboards. Doctor-card geometry: single-row layout, 96px min height,
 * p-5 padding, circular icon chip, decorative pattern pinned bottom-right.
 *
 * The eye toggle, masked amount and history button logic live here so both
 * dashboards behave identically.
 */
export const FinanceSummaryCard = ({
  title,
  amount,
  icon,
  defaultVisible = false,
  onHistoryClick,
  onClick,
  active = false,
}: FinanceSummaryCardProps) => {
  const [visible, setVisible] = useState(defaultVisible);
  const { integer, decimal } = splitNaira(amount);

  return (
    <div
      onClick={onClick}
      className={`relative flex min-h-[96px] w-1/3 min-w-0 flex-1 items-center justify-between overflow-hidden rounded-lg bg-[#0c1628] p-5 text-left text-white shadow-md transition hover:brightness-105 ${
        active ? "ring-2 ring-[#573FD1] ring-offset-2" : ""
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Icon + text block */}
      <div className="relative z-10 flex min-w-0 items-center gap-3.5">
        <div className="shrink-0 rounded-full bg-white/10 p-3">{icon}</div>
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="truncate text-lg font-semibold leading-snug">
              {title}
            </h3>
            {onHistoryClick && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onHistoryClick();
                }}
                className="shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-medium text-white/80 transition hover:bg-white/10"
              >
                History &rsaquo;
              </button>
            )}
          </div>
          <p className="mt-0.5 whitespace-nowrap text-2xl font-semibold leading-none">
            {visible ? (
              <>
                {integer}
                <span className="text-base font-semibold">{decimal}</span>
              </>
            ) : (
              "₦\u00A0***\u00A0,\u00A0***\u00A0.\u00A0**"
            )}
          </p>
        </div>
      </div>

      {/* Eye toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setVisible((v) => !v);
        }}
        className="relative z-10 shrink-0 rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
        aria-label={visible ? `Hide ${title} amount` : `Show ${title} amount`}
      >
        {visible ? <Eye size={20} /> : <EyeOff size={20} />}
      </button>

      <img
        src={cardPattern}
        alt=""
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 h-16 w-auto max-w-[42%] object-contain object-bottom-right"
      />
    </div>
  );
};

// ─── Expenses count card (light notification variant) ───────────────────────

type FinanceExpensesCountCardProps = {
  count: number;
};

/**
 * Light expenses-count card shown as the third card when a summary card is
 * expanded. Matches the notification-variant styling for visual consistency.
 */
export const FinanceExpensesCountCard = ({
  count,
}: FinanceExpensesCountCardProps) => (
  <div className="relative flex min-h-[96px] w-1/3 min-w-0 flex-1 items-center justify-between overflow-hidden rounded-lg border border-[#FA7401] bg-gradient-to-br from-[#FFF5EE] via-white to-white p-5 text-left shadow-md transition hover:brightness-105">
    <div className="relative z-10 flex min-w-0 items-center gap-3.5">
      <div className="shrink-0 rounded-full bg-orange-100 p-3">
        <ReceiptText size={24} className="text-[#FA7401]" />
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-lg font-semibold leading-snug text-gray-900">
          Total Expenses Count
        </h3>
        <p className="mt-0.5 whitespace-nowrap text-sm text-gray-600">
          {count} recorded expenses
        </p>
      </div>
    </div>

    <img
      src={notificationPattern}
      alt=""
      aria-hidden
      className="pointer-events-none absolute bottom-0 right-0 h-16 w-auto max-w-[42%] object-contain object-bottom-right"
    />
  </div>
);

export default FinanceSummaryCard;
