// TODO: Replace with real API data

export interface ExpenditureLogRecord {
  id: string;
  date: string;
  category: "supplies" | "salary" | "utility" | "maintenance" | "equipment" | "other";
  description: string;
  vendor: string;
  amount: number;
  recordedBy: string;
  receiptRef: string | null;
}

export const mockExpenditureLogRecords: ExpenditureLogRecord[] = [
  {
    id: "EXP-001",
    date: "2026-11-01",
    category: "supplies",
    description: "Medical consumables — gloves, syringes, gauze",
    vendor: "MedStore Nigeria Ltd",
    amount: 320000,
    recordedBy: "Cashier - James",
    receiptRef: "RCP-EXP-2026-001",
  },
  {
    id: "EXP-002",
    date: "2026-11-05",
    category: "utility",
    description: "PHCN electricity bill — October",
    vendor: "IKEDC",
    amount: 85000,
    recordedBy: "Cashier - James",
    receiptRef: "RCP-EXP-2026-002",
  },
  {
    id: "EXP-003",
    date: "2026-11-10",
    category: "maintenance",
    description: "Generator servicing and fuel top-up",
    vendor: "PowerGen Services",
    amount: 55000,
    recordedBy: "Cashier - James",
    receiptRef: null,
  },
];
