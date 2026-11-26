// TODO: Replace with real API data

export interface DefaulterRecord {
  id: string;
  patientName: string;
  patientId: string;
  phone: string;
  amountOwed: number;
  daysOverdue: number;
  lastPaymentDate: string | null;
  escalationLevel: "low" | "medium" | "high";
}

export const mockDefaultersRecords: DefaulterRecord[] = [
  {
    id: "DEF-001",
    patientName: "Sunday Okafor",
    patientId: "PAT-10070",
    phone: "+2348012345678",
    amountOwed: 75000,
    daysOverdue: 45,
    lastPaymentDate: "2026-10-01",
    escalationLevel: "medium",
  },
  {
    id: "DEF-002",
    patientName: "Amaka Ikenna",
    patientId: "PAT-10071",
    phone: "+2348098765432",
    amountOwed: 150000,
    daysOverdue: 90,
    lastPaymentDate: null,
    escalationLevel: "high",
  },
  {
    id: "DEF-003",
    patientName: "Yusuf Abdullahi",
    patientId: "PAT-10072",
    phone: "+2348055544433",
    amountOwed: 18000,
    daysOverdue: 15,
    lastPaymentDate: "2026-11-05",
    escalationLevel: "low",
  },
];
