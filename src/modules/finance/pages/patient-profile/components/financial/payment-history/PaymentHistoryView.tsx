import { useMemo, useState } from "react";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import {
  mockPaymentHistoryRecords,
  PAYMENT_HISTORY_PAGE_SIZE,
  type PaymentHistoryRecord,
} from "../../../data/mockPaymentHistoryData";
import TablePagination from "@finance/shared/components/TablePagination";
import PaymentHistoryReceiptModal from "@finance/pages/reports/payment-history-logs/components/PaymentHistoryReceiptModal";
import type { PaymentHistoryLogRecord } from "@finance/pages/reports/payment-history-logs/data/mockPaymentHistoryLogRecords";
import PaymentHistoryTable from "./PaymentHistoryTable";

// ─── Adapter ─────────────────────────────────────────────────────────────────

/**
 * Maps the leaner PaymentHistoryRecord (patient-profile) into the full
 * PaymentHistoryLogRecord shape that PaymentHistoryReceiptModal expects.
 * All receipt-specific fields are already carried on the record.
 */
function toReceiptRecord(rec: PaymentHistoryRecord): PaymentHistoryLogRecord {
  return {
    id: rec.id,
    patientName: rec.payerName,
    patientId: rec.payerUniqueId,
    phoneNumber: rec.payerPhone,
    date: rec.date,
    time: rec.time,
    amount: rec.amount,
    patientType: "PRIVATE",
    paymentType: rec.type,
    remark: "Successful",
    payeeName: rec.payeeName,
    payeePhone: rec.payeePhone,
    payerName: rec.payerName,
    payerUniqueId: rec.payerUniqueId,
    payerPhone: rec.payerPhone,
    description: rec.description,
    transactionMethod: rec.transactionMethod,
    transactionReceiptNo: rec.transactionReceiptNo,
    transactionDateTime: rec.transactionDateTime,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

const PaymentHistoryView = () => {
  const records = useMemo(() => mockPaymentHistoryRecords, []);

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(records, PAYMENT_HISTORY_PAGE_SIZE);

  // selectedRecord drives the receipt modal — null = closed
  const [selectedRecord, setSelectedRecord] =
    useState<PaymentHistoryRecord | null>(null);

  return (
    <>
      <div>
        <p className="mb-1 text-xs font-medium text-gray-500">Step 2</p>
        <h3 className="mb-4 text-sm font-semibold text-gray-900">
          Payment History
        </h3>

        <div className="rounded-[15px] border border-[#D4D4D4] bg-white shadow-sm">
          {/* Table */}
          <PaymentHistoryTable
            records={paginatedItems}
            currentPage={currentPage}
            pageSize={pageSize}
            onView={setSelectedRecord}
          />

          {/* Pagination */}
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            className="border-t border-[#D4D4D4] px-4 py-4"
          />
        </div>
      </div>

      {/* Receipt modal — rendered outside the card, overlays the full page */}
      {selectedRecord && (
        <PaymentHistoryReceiptModal
          record={toReceiptRecord(selectedRecord)}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </>
  );
};

export default PaymentHistoryView;
