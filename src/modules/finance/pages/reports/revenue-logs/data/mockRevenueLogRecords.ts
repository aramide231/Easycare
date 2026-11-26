// TODO: Replace with real API data

export interface RevenueLogRecord {
  id: string;
  date: string;
  source: "outpatient" | "inpatient" | "pharmacy" | "laboratory" | "radiology" | "procedure" | "other";
  description: string;
  payerType: "self" | "hmo" | "nhis";
  amount: number;
  recordedBy: string;
}

export const mockRevenueLogRecords: RevenueLogRecord[] = [
  {
    id: "REV-001",
    date: "2026-11-25",
    source: "outpatient",
    description: "OPD collections — morning shift",
    payerType: "self",
    amount: 185000,
    recordedBy: "James Obi",
  },
  {
    id: "REV-002",
    date: "2026-11-25",
    source: "pharmacy",
    description: "Pharmacy sales — daily total",
    payerType: "self",
    amount: 92000,
    recordedBy: "James Obi",
  },
  {
    id: "REV-003",
    date: "2026-11-24",
    source: "laboratory",
    description: "Lab collections — Nov 24",
    payerType: "nhis",
    amount: 48000,
    recordedBy: "James Obi",
  },
  {
    id: "REV-004",
    date: "2026-11-24",
    source: "inpatient",
    description: "Ward billing — HMO batch",
    payerType: "hmo",
    amount: 320000,
    recordedBy: "James Obi",
  },
];
