import { TrendingDown, Wallet } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  FinanceExpensesCountCard,
  FinanceSummaryCard,
} from "@finance/shared/components/FinanceSummaryCard";
import FinanceNotificationCard from "@finance/shared/components/FinanceNotificationCard";

// ─── Types ────────────────────────────────────────────────────────────────────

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
    <div className="mb-6 flex w-full gap-4">
      <FinanceSummaryCard
        title="Total Expenditure"
        amount={totalExpenditure}
        icon={<TrendingDown size={24} className="text-white/85" />}
        defaultVisible={false}
        onHistoryClick={
          totalExpenditureActive
            ? undefined
            : () => navigate("/finance/expenditure-logs")
        }
        onClick={onTotalExpenditureClick}
        active={totalExpenditureActive}
      />
      <FinanceSummaryCard
        title="Your Expenses"
        amount={yourExpenses}
        icon={<Wallet size={24} className="text-white/85" />}
        defaultVisible
        onHistoryClick={
          yourExpensesActive
            ? undefined
            : () => navigate("/finance/expenditure-logs")
        }
        onClick={onYourExpensesClick}
        active={yourExpensesActive}
      />
      {showExpensesCount ? (
        <FinanceExpensesCountCard count={expensesCount} />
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
