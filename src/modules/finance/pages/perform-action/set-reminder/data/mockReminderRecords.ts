// TODO: Replace with real API data

export interface ReminderRecord {
  id: string;
  patientName: string;
  patientId: string;
  amountOwed: number;
  dueDate: string;
  note: string;
  status: "active" | "dismissed" | "sent";
  createdAt: string;
}

export const mockReminderRecords: ReminderRecord[] = [
  {
    id: "REM-001",
    patientName: "Emeka Nwosu",
    patientId: "PAT-10034",
    amountOwed: 60000,
    dueDate: "2026-12-05",
    note: "Second reminder — partial balance from Nov admission",
    status: "active",
    createdAt: "2026-11-25",
  },
  {
    id: "REM-002",
    patientName: "Sunday Okafor",
    patientId: "PAT-10070",
    amountOwed: 75000,
    dueDate: "2026-11-30",
    note: "Overdue balance from Oct. Surgery",
    status: "sent",
    createdAt: "2026-11-20",
  },
];
