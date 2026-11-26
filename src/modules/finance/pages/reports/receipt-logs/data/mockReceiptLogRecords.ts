// TODO: Replace with real API data

export interface ReceiptLogRecord {
  id: string;
  receiptNumber: string;
  patientName: string;
  patientId: string;
  invoiceNumber: string;
  paymentDate: string;
  amountPaid: number;
  paymentMethod: "cash" | "pos" | "transfer" | "hmo" | "nhis";
  cashier: string;
}

export const mockReceiptLogRecords: ReceiptLogRecord[] = [
  {
    id: "RCP-001",
    receiptNumber: "RCP-2026-00201",
    patientName: "Adaeze Okonkwo",
    patientId: "PAT-10021",
    invoiceNumber: "INV-2026-00118",
    paymentDate: "2026-11-15",
    amountPaid: 18500,
    paymentMethod: "pos",
    cashier: "James Obi",
  },
  {
    id: "RCP-002",
    receiptNumber: "RCP-2026-00202",
    patientName: "Grace Okoro",
    patientId: "PAT-10090",
    invoiceNumber: "INV-2026-00115",
    paymentDate: "2026-11-22",
    amountPaid: 95000,
    paymentMethod: "transfer",
    cashier: "James Obi",
  },
  {
    id: "RCP-003",
    receiptNumber: "RCP-2026-00203",
    patientName: "Chidi Obi",
    patientId: "PAT-10056",
    invoiceNumber: "INV-2026-00124",
    paymentDate: "2026-11-25",
    amountPaid: 30000,
    paymentMethod: "cash",
    cashier: "James Obi",
  },
];
