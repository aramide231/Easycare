// TODO: Implement Payment History Logs report page
// Full transaction history per patient — every payment event with method, date and running balance.

import PaymentHistoryLogsLog from "./components/PaymentHistoryLogsLog";

const PaymentHistoryLogsPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">
          Payment History Logs
        </h1>
      </div>
      <PaymentHistoryLogsLog />
    </div>
  );
};

export default PaymentHistoryLogsPreview;
