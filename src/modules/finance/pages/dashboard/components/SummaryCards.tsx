import { useState } from "react";
import { Eye, EyeOff, BarChart2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { splitNaira } from "../lib/formatCurrency";
import FinanceNotificationCard from "@finance/shared/components/FinanceNotificationCard";

// ─── Types ─────────────────────────────────────────────────────────────────

type RevenueCardProps = {
  title: string;
  amount: number;
  showHistory?: boolean;
  onHistoryClick?: () => void;
  onClick?: () => void;
  active?: boolean;
};

type EarningsCardProps = {
  title: string;
  amount: number;
  showHistory?: boolean;
  onHistoryClick?: () => void;
  onClick?: () => void;
  active?: boolean;
};

type ExpensesCardProps = {
  title: string;
  count: number;
};

// ─── Revenue Card (dark purple, hidden/reveal toggle) ───────────────────────

function RevenueCard({
  title,
  amount,
  showHistory = false,
  onHistoryClick,
  onClick,
  active = false,
}: RevenueCardProps) {
  const [visible, setVisible] = useState(false);
  const { integer, decimal } = splitNaira(amount);

  return (
    <div
      onClick={onClick}
      className={`relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-xl px-6 py-5 text-white transition-colors duration-200 ${active ? "bg-[#3D2A9E]" : "bg-[#573FD1]"} ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-white/90">{title}</span>
        {showHistory && onHistoryClick && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onHistoryClick();
            }}
            className="flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium text-white/80 transition hover:bg-white/10"
          >
            History &rsaquo;
          </button>
        )}
      </div>

      {/* Amount */}
      <div className="mt-3 flex items-end justify-between">
        <p className="text-[1.65rem] font-medium leading-none tracking-tight">
          {visible ? (
            <>
              {integer}
              <span className="text-lg font-medium">{decimal}</span>
            </>
          ) : (
            <span className="text-[1.65rem] font-medium">₦ *** , *** . **</span>
          )}
        </p>

        {/* Eye toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setVisible((v) => !v);
          }}
          className="shrink-0 rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
          aria-label={visible ? "Hide amount" : "Show amount"}
        >
          {visible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
    </div>
  );
}

// ─── Earnings Card (same purple, slightly different icon position) ───────────

function EarningsCard({
  title,
  amount,
  showHistory = false,
  onHistoryClick,
  onClick,
  active = false,
}: EarningsCardProps) {
  const [visible, setVisible] = useState(true);
  const { integer, decimal } = splitNaira(amount);

  return (
    <div
      onClick={onClick}
      className={`relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-xl px-6 py-5 text-white transition-colors duration-200 ${active ? "bg-[#3D2A9E]" : "bg-[#573FD1]"} ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <BarChart2 size={16} className="text-white/70" />
          <span className="text-sm text-white/90">{title}</span>
        </div>
        {showHistory && onHistoryClick && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onHistoryClick();
            }}
            className="flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium text-white/80 transition hover:bg-white/10"
          >
            History &rsaquo;
          </button>
        )}
      </div>

      {/* Amount */}
      <div className="mt-3 flex items-end justify-between">
        <p className="text-[1.65rem] font-medium leading-none tracking-tight">
          {visible ? (
            <>
              {integer}
              <span className="text-lg font-medium">{decimal}</span>
            </>
          ) : (
            <span className="text-[1.65rem] font-medium">₦ *** , *** . **</span>
          )}
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setVisible((v) => !v);
          }}
          className="shrink-0 rounded-full p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
          aria-label={visible ? "Hide earnings" : "Show earnings"}
        >
          {visible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
    </div>
  );
}

// ─── Expenses Count Card (light purple outline) ──────────────────────────────

function ExpensesCountCard({ title, count }: ExpensesCardProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-between rounded-xl border border-[#573FD1]/30 bg-[#F3F0FD] px-6 py-5">
      <span className="text-sm font-medium text-[#573FD1]">{title}</span>
      <p className="mt-3 text-2xl font-semibold leading-none text-[#573FD1]">
        {count}
      </p>
    </div>
  );
}

// ─── Composed section ────────────────────────────────────────────────────────

type Props = {
  totalRevenue: number;
  earnings: number;
  expensesCount?: number;
  notificationCount?: number;
  showExpensesCount?: boolean;
  revenueActive?: boolean;
  earningsActive?: boolean;
  onRevenueCardClick?: () => void;
  onEarningsCardClick?: () => void;
};

const SummaryCards = ({
  totalRevenue,
  earnings,
  expensesCount = 235,
  notificationCount = 0,
  showExpensesCount = false,
  revenueActive = false,
  earningsActive = false,
  onRevenueCardClick,
  onEarningsCardClick,
}: Props) => {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex flex-col gap-6 sm:flex-row">
      <RevenueCard
        title="Total Revenue"
        amount={totalRevenue}
        showHistory
        onHistoryClick={() => navigate("/finance/revenue-logs")}
        onClick={onRevenueCardClick}
        active={revenueActive}
      />
      <EarningsCard
        title="Your Earnings"
        amount={earnings}
        showHistory
        onHistoryClick={() => navigate("/finance/revenue-logs")}
        onClick={onEarningsCardClick}
        active={earningsActive}
      />
      {showExpensesCount ? (
        <ExpensesCountCard title="Total Expenses Count" count={expensesCount} />
      ) : (
        <FinanceNotificationCard
          notificationCount={notificationCount}
          onClick={() => navigate("/finance/notifications")}
        />
      )}
    </div>
  );
};

export default SummaryCards;
