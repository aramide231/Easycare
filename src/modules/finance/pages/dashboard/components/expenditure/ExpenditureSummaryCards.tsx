import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { splitNaira } from "../../lib/formatCurrency";
import FinanceNotificationCard from "@finance/shared/components/FinanceNotificationCard";

// ─── Types ────────────────────────────────────────────────────────────────────

type TotalExpenditureCardProps = {
  amount: number;
  onHistoryClick?: () => void;
  onClick?: () => void;
  active?: boolean;
};

type YourExpensesCardProps = {
  amount: number;
  onHistoryClick?: () => void;
  onClick?: () => void;
  active?: boolean;
};

type ExpensesCountCardProps = {
  count: number;
};

type Props = {
  totalExpenditure: number;
  yourExpenses: number;
  notificationCount?: number;
  expensesCount?: number;
  showExpensesCount?: boolean;
  totalExpenditureActive?: boolean;
  yourExpensesActive?: boolean;
  onTotalExpenditureClick?: () => void;
  onYourExpensesClick?: () => void;
};

// ─── Total Expenditure Card (purple, eye-off/masked by default) ───────────────

function TotalExpenditureCard({
  amount,
  onHistoryClick,
  onClick,
  active = false,
}: TotalExpenditureCardProps) {
  const [visible, setVisible] = useState(false);
  const { integer, decimal } = splitNaira(amount);

  return (
    <div
      onClick={onClick}
      className={`relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-xl px-6 py-5 text-white transition-colors duration-200 ${
        active ? "bg-[#3D2A9E]" : "bg-[#573FD1]"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-white/90">Total Expenditure</span>
        {!active && onHistoryClick && (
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
          aria-label={visible ? "Hide amount" : "Show amount"}
        >
          {visible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
    </div>
  );
}

// ─── Your Expenses Card (purple, eye-on/visible by default) ──────────────────

function YourExpensesCard({
  amount,
  onHistoryClick,
  onClick,
  active = false,
}: YourExpensesCardProps) {
  const [visible, setVisible] = useState(true);
  const { integer, decimal } = splitNaira(amount);

  return (
    <div
      onClick={onClick}
      className={`relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-xl px-6 py-5 text-white transition-colors duration-200 ${
        active ? "bg-[#3D2A9E]" : "bg-[#573FD1]"
      } ${onClick ? "cursor-pointer" : ""}`}
    >
      {/* Top row */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-white/90">Your Expenses</span>
        {!active && onHistoryClick && (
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
          aria-label={visible ? "Hide expenses" : "Show expenses"}
        >
          {visible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
    </div>
  );
}

// ─── Total Expenses Count Card (light purple outline) ─────────────────────────

function ExpensesCountCard({ count }: ExpensesCountCardProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-between rounded-xl border border-[#573FD1]/30 bg-[#F3F0FD] px-6 py-5">
      <span className="text-sm font-medium text-[#573FD1]">
        Total Expenses Count
      </span>
      <p className="mt-3 text-2xl font-semibold leading-none text-[#573FD1]">
        {count}
      </p>
    </div>
  );
}

// ─── Composed section ─────────────────────────────────────────────────────────

const ExpenditureSummaryCards = ({
  totalExpenditure,
  yourExpenses,
  notificationCount = 0,
  expensesCount = 235,
  showExpensesCount = false,
  totalExpenditureActive = false,
  yourExpensesActive = false,
  onTotalExpenditureClick,
  onYourExpensesClick,
}: Props) => {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row">
      <TotalExpenditureCard
        amount={totalExpenditure}
        onHistoryClick={() => navigate("/finance/expenditure-logs")}
        onClick={onTotalExpenditureClick}
        active={totalExpenditureActive}
      />
      <YourExpensesCard
        amount={yourExpenses}
        onHistoryClick={() => navigate("/finance/expenditure-logs")}
        onClick={onYourExpensesClick}
        active={yourExpensesActive}
      />
      {showExpensesCount ? (
        <ExpensesCountCard count={expensesCount} />
      ) : (
        <FinanceNotificationCard
          notificationCount={notificationCount}
          onClick={() => navigate("/finance/notifications")}
        />
      )}
    </div>
  );
};

export default ExpenditureSummaryCards;
