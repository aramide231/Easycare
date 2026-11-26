// TODO: Replace with real API data

export interface BillSummaryRecord {
  id: string;
  billNumber: string;
  patientName: string;
  patientId: string;
  date: string;
  services: string[];
  subtotal: number;
  discount: number;
  total: number;
  payerType: "self" | "hmo" | "nhis";
  status: "paid" | "unpaid" | "partial";
}

export const mockBillSummaryRecords: BillSummaryRecord[] = [
  {
    id: "BILL-001",
    billNumber: "INV-2026-00124",
    patientName: "Chidi Obi",
    patientId: "PAT-10056",
    date: "2026-11-25",
    services: ["Consultation", "Lab Tests", "Medication"],
    subtotal: 32000,
    discount: 2000,
    total: 30000,
    payerType: "self",
    status: "paid",
  },
  {
    id: "BILL-002",
    billNumber: "INV-2026-00125",
    patientName: "Ngozi Eze",
    patientId: "PAT-10057",
    date: "2026-11-25",
    services: ["Admission", "Surgery", "Pharmacy"],
    subtotal: 250000,
    discount: 0,
    total: 250000,
    payerType: "hmo",
    status: "partial",
  },
];
