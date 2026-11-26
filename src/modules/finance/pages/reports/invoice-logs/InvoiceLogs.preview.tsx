// TODO: Implement Invoice Logs report page
// Complete log of all generated invoices — patient, services rendered, amounts and status.

import InvoiceLogsLog from "./components/InvoiceLogsLog";

const InvoiceLogsPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Invoice Logs</h1>
      </div>
      <InvoiceLogsLog />
    </div>
  );
};

export default InvoiceLogsPreview;
