// TODO: Replace with real API data

export interface DischargedPatient {
  id: string;
  patientName: string;
  patientId: string;
  ward: string;
  admissionDate: string;
  dischargeDate: string;
  totalBill: number;
  amountPaid: number;
  balance: number;
  settlementStatus: "settled" | "partial" | "unsettled";
  receiptIssued: boolean;
}

export const mockDischargedPatients: DischargedPatient[] = [
  {
    id: "DIS-001",
    patientName: "Grace Okoro",
    patientId: "PAT-10090",
    ward: "Maternity Ward",
    admissionDate: "2026-11-15",
    dischargeDate: "2026-11-22",
    totalBill: 95000,
    amountPaid: 95000,
    balance: 0,
    settlementStatus: "settled",
    receiptIssued: true,
  },
  {
    id: "DIS-002",
    patientName: "Peter Oluwole",
    patientId: "PAT-10091",
    ward: "General Ward A",
    admissionDate: "2026-11-18",
    dischargeDate: "2026-11-25",
    totalBill: 56000,
    amountPaid: 30000,
    balance: 26000,
    settlementStatus: "partial",
    receiptIssued: false,
  },
];
