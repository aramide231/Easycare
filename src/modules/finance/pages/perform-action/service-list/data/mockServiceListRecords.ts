// TODO: Replace with real API data

export interface ServiceItem {
  id: string;
  serviceName: string;
  category: "consultation" | "laboratory" | "pharmacy" | "radiology" | "ward" | "procedure" | "other";
  unitPrice: number;
  unit: string;
  isActive: boolean;
}

export const mockServiceListRecords: ServiceItem[] = [
  {
    id: "SVC-001",
    serviceName: "General Consultation",
    category: "consultation",
    unitPrice: 5000,
    unit: "per visit",
    isActive: true,
  },
  {
    id: "SVC-002",
    serviceName: "Full Blood Count (FBC)",
    category: "laboratory",
    unitPrice: 4500,
    unit: "per test",
    isActive: true,
  },
  {
    id: "SVC-003",
    serviceName: "Chest X-Ray",
    category: "radiology",
    unitPrice: 12000,
    unit: "per scan",
    isActive: true,
  },
  {
    id: "SVC-004",
    serviceName: "IV Drip (Normal Saline)",
    category: "pharmacy",
    unitPrice: 3500,
    unit: "per litre",
    isActive: true,
  },
  {
    id: "SVC-005",
    serviceName: "Minor Surgery",
    category: "procedure",
    unitPrice: 45000,
    unit: "per procedure",
    isActive: true,
  },
];
