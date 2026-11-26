// TODO: Implement Expenditure Logs report page
// Filterable log of all hospital expenditures — supplier payments, overhead, salaries, etc.

import ExpenditureLogsLog from "./components/ExpenditureLogsLog";

const ExpenditureLogsPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">
          Expenditure Logs
        </h1>
      </div>
      <ExpenditureLogsLog />
    </div>
  );
};

export default ExpenditureLogsPreview;
