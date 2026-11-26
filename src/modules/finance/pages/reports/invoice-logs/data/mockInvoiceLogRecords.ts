// TODO: Replace with real API data

export interface InvoiceLogRecord {
  id: string;
  invoiceNumber: string;
  patientName: string;
  patientId: string;
  issuedDate: string;
  services: string[];
  totalAmount: number;
  payerType: "self" | "hmo" | "nhis";
  status: "paid" | "unpaid" | "partial" | "cancelled";
}

export const mockInvoiceLogRecords: InvoiceLogRecord[] = [
  {
    id: "INV-LOG-001",
    invoiceNumber: "INV-2026-00118",
    patientName: "Adaeze Okonkwo",
    patientId: "PAT-10021",
    issuedDate: "2026-11-15",
    services: ["Consultation", "Lab Tests"],
    totalAmount: 18500,
    payerType: "self",
    status: "paid",
  },
  {
    id: "INV-LOG-002",
    invoiceNumber: "INV-2026-00119",
    patientName: "Ibrahim Musa",
    patientId: "PAT-10081",
    issuedDate: "2026-11-20",
    services: ["Admission", "Ward (16 days)", "Pharmacy"],
    totalAmount: 400000,
    payerType: "hmo",
    status: "partial",
  },
  {
    id: "INV-LOG-003",
    invoiceNumber: "INV-2026-00120",
    patientName: "Taiwo Adeleke",
    patientId: "PAT-10060",
    issuedDate: "2026-11-22",
    services: ["Surgery", "ICU (3 days)", "Medication"],
    totalAmount: 285000,
    payerType: "nhis",
    status: "unpaid",
  },
];
