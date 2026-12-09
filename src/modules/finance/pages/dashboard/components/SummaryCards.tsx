import { BarChart2, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  FinanceExpensesCountCard,
  FinanceSummaryCard,
} from "@finance/shared/components/FinanceSummaryCard";
import FinanceNotificationCard from "@finance/shared/components/FinanceNotificationCard";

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
    <div className="mb-6 flex w-full gap-4">
      <FinanceSummaryCard
        title="Total Revenue"
        amount={totalRevenue}
        icon={<TrendingUp size={24} className="text-white/85" />}
        defaultVisible={false}
        onHistoryClick={() => navigate("/finance/revenue-logs")}
        onClick={onRevenueCardClick}
        active={revenueActive}
      />
      <FinanceSummaryCard
        title="Your Earnings"
        amount={earnings}
        icon={<BarChart2 size={24} className="text-white/85" />}
        defaultVisible
        onHistoryClick={() => navigate("/finance/revenue-logs")}
        onClick={onEarningsCardClick}
        active={earningsActive}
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

export default SummaryCards;
