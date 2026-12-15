// ─── Types ────────────────────────────────────────────────────────────────────

export type DebtorCategory = "HMO" | "PRIVATE" | "NHIS" | "COMPANY" | "STAFF";

export type DebtorStatus = "Partially Paid" | "Unpaid" | "Overdue" | "Pending";

export interface DebtorRecord {
  id: number;
  patientName: string;
  /** ISO date string e.g. "2026-12-02" */
  date: string;
  /** e.g. "10:30 AM" */
  time: string;
  category: DebtorCategory;
  invoiceRef: string;
  totalBilled: number;
  amountPaid: number;
  outstandingBalance: number;
  /** ISO date string for due date — derived from visit date + days */
  dueDate: string;
  /** Days since visit (displayed as "cont'd X days of visit") */
  daysSinceVisit: number;
  status: DebtorStatus;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const DEBTORS_PAGE_SIZE = 9;

// ─── Seed data ────────────────────────────────────────────────────────────────

export const mockDebtorsRecords: DebtorRecord[] = [
  {
    id: 1,
    patientName: "John Doe",
    date: "2026-12-02",
    time: "09:00 AM",
    category: "HMO",
    invoiceRef: "INV-20261206-33",
    totalBilled: 70000,
    amountPaid: 60000,
    outstandingBalance: 10000,
    dueDate: "2026-12-16",
    daysSinceVisit: 12,
    status: "Partially Paid",
  },
  {
    id: 2,
    patientName: "Jane Doe",
    date: "2026-12-02",
    time: "10:15 AM",
    category: "HMO",
    invoiceRef: "INV-20261206-34",
    totalBilled: 70000,
    amountPaid: 60000,
    outstandingBalance: 10000,
    dueDate: "2026-12-16",
    daysSinceVisit: 12,
    status: "Partially Paid",
  },
  {
    id: 3,
    patientName: "Emeka Okafor",
    date: "2026-11-15",
    time: "08:30 AM",
    category: "PRIVATE",
    invoiceRef: "INV-20261115-12",
    totalBilled: 45000,
    amountPaid: 0,
    outstandingBalance: 45000,
    dueDate: "2026-11-29",
    daysSinceVisit: 29,
    status: "Overdue",
  },
  {
    id: 4,
    patientName: "Amaka Eze",
    date: "2026-11-20",
    time: "11:00 AM",
    category: "NHIS",
    invoiceRef: "INV-20261120-07",
    totalBilled: 25000,
    amountPaid: 0,
    outstandingBalance: 25000,
    dueDate: "2026-12-04",
    daysSinceVisit: 24,
    status: "Unpaid",
  },
  {
    id: 5,
    patientName: "Taiwo Adeyemi",
    date: "2026-12-01",
    time: "02:00 PM",
    category: "COMPANY",
    invoiceRef: "INV-20261201-21",
    totalBilled: 120000,
    amountPaid: 80000,
    outstandingBalance: 40000,
    dueDate: "2026-12-15",
    daysSinceVisit: 13,
    status: "Partially Paid",
  },
  {
    id: 6,
    patientName: "Funke Bello",
    date: "2026-11-28",
    time: "03:30 PM",
    category: "HMO",
    invoiceRef: "INV-20261128-55",
    totalBilled: 60000,
    amountPaid: 20000,
    outstandingBalance: 40000,
    dueDate: "2026-12-12",
    daysSinceVisit: 16,
    status: "Partially Paid",
  },
  {
    id: 7,
    patientName: "Ibrahim Musa",
    date: "2026-11-10",
    time: "08:00 AM",
    category: "NHIS",
    invoiceRef: "INV-20261110-03",
    totalBilled: 18000,
    amountPaid: 0,
    outstandingBalance: 18000,
    dueDate: "2026-11-24",
    daysSinceVisit: 34,
    status: "Overdue",
  },
  {
    id: 8,
    patientName: "Chidinma Obi",
    date: "2026-12-05",
    time: "01:00 PM",
    category: "PRIVATE",
    invoiceRef: "INV-20261205-19",
    totalBilled: 95000,
    amountPaid: 50000,
    outstandingBalance: 45000,
    dueDate: "2026-12-19",
    daysSinceVisit: 9,
    status: "Partially Paid",
  },
  {
    id: 9,
    patientName: "Yakubu Danladi",
    date: "2026-11-25",
    time: "09:45 AM",
    category: "STAFF",
    invoiceRef: "INV-20261125-41",
    totalBilled: 32000,
    amountPaid: 0,
    outstandingBalance: 32000,
    dueDate: "2026-12-09",
    daysSinceVisit: 19,
    status: "Pending",
  },
  {
    id: 10,
    patientName: "Ngozi Nwosu",
    date: "2026-10-30",
    time: "10:00 AM",
    category: "COMPANY",
    invoiceRef: "INV-20261030-08",
    totalBilled: 200000,
    amountPaid: 150000,
    outstandingBalance: 50000,
    dueDate: "2026-11-13",
    daysSinceVisit: 45,
    status: "Overdue",
  },
  {
    id: 11,
    patientName: "Seun Adebayo",
    date: "2026-12-07",
    time: "11:30 AM",
    category: "HMO",
    invoiceRef: "INV-20261207-62",
    totalBilled: 55000,
    amountPaid: 30000,
    outstandingBalance: 25000,
    dueDate: "2026-12-21",
    daysSinceVisit: 7,
    status: "Partially Paid",
  },
  {
    id: 12,
    patientName: "Halima Sule",
    date: "2026-11-05",
    time: "04:00 PM",
    category: "NHIS",
    invoiceRef: "INV-20261105-14",
    totalBilled: 15000,
    amountPaid: 0,
    outstandingBalance: 15000,
    dueDate: "2026-11-19",
    daysSinceVisit: 39,
    status: "Overdue",
  },
  {
    id: 13,
    patientName: "Kayode Martins",
    date: "2026-12-03",
    time: "08:15 AM",
    category: "PRIVATE",
    invoiceRef: "INV-20261203-28",
    totalBilled: 88000,
    amountPaid: 44000,
    outstandingBalance: 44000,
    dueDate: "2026-12-17",
    daysSinceVisit: 11,
    status: "Partially Paid",
  },
  {
    id: 14,
    patientName: "Blessing Okwu",
    date: "2026-11-18",
    time: "12:00 PM",
    category: "STAFF",
    invoiceRef: "INV-20261118-09",
    totalBilled: 40000,
    amountPaid: 10000,
    outstandingBalance: 30000,
    dueDate: "2026-12-02",
    daysSinceVisit: 26,
    status: "Overdue",
  },
  {
    id: 15,
    patientName: "Godwin Onah",
    date: "2026-12-08",
    time: "03:00 PM",
    category: "COMPANY",
    invoiceRef: "INV-20261208-77",
    totalBilled: 150000,
    amountPaid: 100000,
    outstandingBalance: 50000,
    dueDate: "2026-12-22",
    daysSinceVisit: 6,
    status: "Partially Paid",
  },
];
