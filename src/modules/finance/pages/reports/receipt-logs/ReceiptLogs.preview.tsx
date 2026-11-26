// TODO: Implement Receipt Logs report page
// Log of all issued payment receipts — patient, amount paid, payment method and cashier.

import ReceiptLogsLog from "./components/ReceiptLogsLog";

const ReceiptLogsPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Receipt Logs</h1>
      </div>
      <ReceiptLogsLog />
    </div>
  );
};

export default ReceiptLogsPreview;
