import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import FinanceCalendar, {
  type DashboardDateRange,
} from "./components/FinanceCalendar";
import ExpenditureSummaryCards from "./components/expenditure/ExpenditureSummaryCards";
import RecentExpenditureTable from "./components/expenditure/RecentExpenditureTable";
import ExpenditureProfileCard from "./components/expenditure/ExpenditureProfileCard";
import type { ExpenditureEntry } from "./data/mockExpenditures";

// Greeting helpers

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function getSubtitle(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Start your day with a positive note!";
  return "Have A Wonderful Day At Work.";
}

// Mock summary totals

const TOTAL_EXPENDITURE = 99500000;
const YOUR_EXPENSES = 100000;
const NOTIFICATION_COUNT = 10;

// Page component

const ExpenditureChartPreview = () => {
  const { user } = useAuth();
  const [selectedEntry, setSelectedEntry] = useState<ExpenditureEntry | null>(
    null,
  );
  const [dateRange, setDateRange] = useState<DashboardDateRange | null>(null);
  const [totalExpenditureExpanded, setTotalExpenditureExpanded] =
    useState(false);
  const [yourExpensesExpanded, setYourExpensesExpanded] = useState(false);

  const handleTotalExpenditureClick = () => {
    const next = !totalExpenditureExpanded;
    setTotalExpenditureExpanded(next);
    setYourExpensesExpanded(false);
    if (next) setSelectedEntry(null);
  };

  const handleYourExpensesClick = () => {
    const next = !yourExpensesExpanded;
    setYourExpensesExpanded(next);
    setTotalExpenditureExpanded(false);
    if (next) setSelectedEntry(null);
  };

  const isAnyExpanded = totalExpenditureExpanded || yourExpensesExpanded;

  return (
    <div className="flex gap-6">
      {/* Main panel */}
      <div className="min-w-0 flex-[3]">
        {/* Greeting */}
        <div className="mb-4 px-1">
          <h2 className="text-xl font-bold text-gray-800">
            {getGreeting()}, {user?.fullName ?? "User"}
          </h2>
          <p className="mt-1 text-sm text-gray-500">{getSubtitle()}</p>
        </div>

        {/* Summary cards */}
        <ExpenditureSummaryCards
          totalExpenditure={TOTAL_EXPENDITURE}
          yourExpenses={YOUR_EXPENSES}
          notificationCount={NOTIFICATION_COUNT}
          showExpensesCount={isAnyExpanded}
          totalExpenditureActive={totalExpenditureExpanded}
          yourExpensesActive={yourExpensesExpanded}
          onTotalExpenditureClick={handleTotalExpenditureClick}
          onYourExpensesClick={handleYourExpensesClick}
        />

        {/* Expenditure table */}
        <RecentExpenditureTable
          selectedEntryId={selectedEntry?.id ?? null}
          onSelectEntry={setSelectedEntry}
          dateRange={dateRange}
          totalExpenditureExpanded={totalExpenditureExpanded}
          yourExpensesExpanded={yourExpensesExpanded}
        />
      </div>

      {/* Right panel (hidden when expanded) */}
      {!isAnyExpanded && (
        <div className="flex w-full max-w-[15rem] shrink-0 flex-col gap-4">
          <FinanceCalendar
            value={dateRange ?? undefined}
            onChange={setDateRange}
            className="w-full"
          />
          {selectedEntry && <ExpenditureProfileCard entry={selectedEntry} />}
        </div>
      )}
    </div>
  );
};

export default ExpenditureChartPreview;
