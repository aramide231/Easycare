// TODO: Implement Bill Summary page
// Aggregated view of all patient bills — itemised services, totals, and payment status.

import BillSummaryLog from "./components/BillSummaryLog";

const BillSummaryPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Bill Summary</h1>
      </div>
      <BillSummaryLog />
    </div>
  );
};

export default BillSummaryPreview;
