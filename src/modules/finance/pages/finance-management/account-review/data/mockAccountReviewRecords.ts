// TODO: Replace with real API data

export interface AccountReviewRecord {
  id: string;
  patientName: string;
  patientId: string;
  totalBilled: number;
  totalPaid: number;
  balance: number;
  status: "cleared" | "outstanding" | "overdue";
  lastActivity: string;
}

export const mockAccountReviewRecords: AccountReviewRecord[] = [
  {
    id: "AR-001",
    patientName: "Adaeze Okonkwo",
    patientId: "PAT-10021",
    totalBilled: 85000,
    totalPaid: 85000,
    balance: 0,
    status: "cleared",
    lastActivity: "2026-11-20",
  },
  {
    id: "AR-002",
    patientName: "Emeka Nwosu",
    patientId: "PAT-10034",
    totalBilled: 120000,
    totalPaid: 60000,
    balance: 60000,
    status: "outstanding",
    lastActivity: "2026-11-22",
  },
  {
    id: "AR-003",
    patientName: "Funke Adesanya",
    patientId: "PAT-10045",
    totalBilled: 45000,
    totalPaid: 0,
    balance: 45000,
    status: "overdue",
    lastActivity: "2026-10-30",
  },
];
