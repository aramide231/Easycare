import { useState } from "react";
import SummaryCards from "./components/SummaryCards";
import RecentPaymentsLog from "./components/RecentPaymentsLog";
import FinanceCalendar from "./components/FinanceCalendar";
import FinancePatientCard from "./components/FinancePatientCard";
import type { RecentPayment } from "./data/mockRecentPayments";
import { useAuth } from "@/context/AuthContext";

const RevenueChartPreview = () => {
  const [selectedPayment, setSelectedPayment] = useState<RecentPayment | null>(
    null,
  );
  const [revenueExpanded, setRevenueExpanded] = useState(false);
  const [earningsExpanded, setEarningsExpanded] = useState(false);
  const { user } = useAuth();

  const handleRevenueCardClick = () => {
    const next = !revenueExpanded;
    setRevenueExpanded(next);
    setEarningsExpanded(false);
    if (next) setSelectedPayment(null);
  };

  const handleEarningsCardClick = () => {
    const next = !earningsExpanded;
    setEarningsExpanded(next);
    setRevenueExpanded(false);
    if (next) setSelectedPayment(null);
  };

  const currentHour = new Date().getHours();

  const getGreeting = () => {
    if (currentHour < 12) return "Good Morning";
    if (currentHour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getSubtitle = () => {
    if (currentHour < 12) return "Start your day with a positive note!";
    return "Have A Wonderful Day At Work.";
  };

  const totalRevenue = 99500000;
  const earnings = 46880000;

  const isAnyExpanded = revenueExpanded || earningsExpanded;

  return (
    <div className="flex gap-6">
      <div className="min-w-0 flex-[3]" data-search-panel-region>
        {/* Greeting */}
        <div className="mb-4 px-1">
          <h2 className="text-xl font-bold text-gray-800">
            {getGreeting()}, {user?.fullName || "User"}
          </h2>
          <p className="mt-1 text-sm text-gray-500">{getSubtitle()}</p>
        </div>

        <SummaryCards
          totalRevenue={totalRevenue}
          earnings={earnings}
          showExpensesCount={isAnyExpanded}
          revenueActive={revenueExpanded}
          earningsActive={earningsExpanded}
          onRevenueCardClick={handleRevenueCardClick}
          onEarningsCardClick={handleEarningsCardClick}
        />

        <RecentPaymentsLog
          selectedPaymentId={selectedPayment?.id ?? null}
          onSelectPayment={setSelectedPayment}
          revenueExpanded={revenueExpanded}
          earningsExpanded={earningsExpanded}
        />
      </div>

      {/* Right panel — only shown in default state */}
      {!isAnyExpanded && (
        <div className="flex w-full max-w-[15rem] shrink-0 flex-col gap-4">
          <FinanceCalendar className="w-full" />
          {selectedPayment && <FinancePatientCard payment={selectedPayment} />}
        </div>
      )}
    </div>
  );
};

export default RevenueChartPreview;
