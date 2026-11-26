// TODO: Replace with real API data

export interface FinanceAdmission {
  id: string;
  patientName: string;
  patientId: string;
  ward: string;
  bedNumber: string;
  admissionDate: string;
  payerType: "self" | "hmo" | "nhis";
  dailyRate: number;
  totalAccrued: number;
  billStatus: "current" | "overdue";
}

export const mockAdmissions: FinanceAdmission[] = [
  {
    id: "ADM-001",
    patientName: "Chidinma Obi",
    patientId: "PAT-10080",
    ward: "General Ward A",
    bedNumber: "GA-04",
    admissionDate: "2026-11-20",
    payerType: "self",
    dailyRate: 8000,
    totalAccrued: 48000,
    billStatus: "current",
  },
  {
    id: "ADM-002",
    patientName: "Ibrahim Musa",
    patientId: "PAT-10081",
    ward: "Private Ward",
    bedNumber: "PW-02",
    admissionDate: "2026-11-10",
    payerType: "hmo",
    dailyRate: 25000,
    totalAccrued: 400000,
    billStatus: "overdue",
  },
];
