// TODO: Implement Revenue Logs report page
// Detailed log of all revenue transactions — collections per department, payer type and period.

import RevenueLogsLog from "./components/RevenueLogsLog";

const RevenueLogsPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Revenue Logs</h1>
      </div>
      <RevenueLogsLog />
    </div>
  );
};

export default RevenueLogsPreview;
