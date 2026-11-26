// TODO: Replace with real API data

export interface PaymentHistoryLogRecord {
  id: string;
  transactionRef: string;
  patientName: string;
  patientId: string;
  invoiceRef: string;
  paymentDate: string;
  amountPaid: number;
  paymentMethod: "cash" | "pos" | "transfer" | "hmo" | "nhis";
  billBefore: number;
  billAfter: number;
  processedBy: string;
}

export const mockPaymentHistoryLogRecords: PaymentHistoryLogRecord[] = [
  {
    id: "PHT-001",
    transactionRef: "TXN-2026-00301",
    patientName: "Emeka Nwosu",
    patientId: "PAT-10034",
    invoiceRef: "INV-2026-00110",
    paymentDate: "2026-11-10",
    amountPaid: 60000,
    paymentMethod: "pos",
    billBefore: 120000,
    billAfter: 60000,
    processedBy: "James Obi",
  },
  {
    id: "PHT-002",
    transactionRef: "TXN-2026-00302",
    patientName: "Grace Okoro",
    patientId: "PAT-10090",
    invoiceRef: "INV-2026-00115",
    paymentDate: "2026-11-22",
    amountPaid: 95000,
    paymentMethod: "transfer",
    billBefore: 95000,
    billAfter: 0,
    processedBy: "James Obi",
  },
];
