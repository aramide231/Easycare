// ─── Types ─────────────────────────────────────────────────────────────────

export type ReceiptTreatmentGuide =
  | "PRIVATE"
  | "FEE FOR SERVICE"
  | "CONSULTATION"
  | "CAPITATED";

export interface ReceiptLogRecord {
  id: number;
  /** Display name e.g. "Adeola Abimbola" */
  patientName: string;
  /** e.g. "P-2025002" */
  patientId: string;
  /** e.g. "08023456789" */
  phoneNumber: string;
  /** ISO date string e.g. "2025-03-12" */
  date: string;
  /** e.g. "11:15 AM" */
  time: string;
  treatmentGuide: ReceiptTreatmentGuide;
  /** Total bill accumulated before payment */
  accumulatedTotalBill: number;
  /** Amount actually paid on this receipt */
  amountPaid: number;
  staff: string;
}

// ─── Constants ──────────────────────────────────────────────────────────────

export const RECEIPT_LOGS_PAGE_SIZE = 9;

// ─── Seed data ──────────────────────────────────────────────────────────────

export const mockReceiptLogRecords: ReceiptLogRecord[] = [
  {
    id: 1,
    patientName: "Adeola Abimbola",
    patientId: "P-2025002",
    phoneNumber: "08023456789",
    date: "2025-03-12",
    time: "11:15 AM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 80000,
    amountPaid: 20000,
    staff: "Titilayo Olayinka",
  },
  {
    id: 2,
    patientName: "Chinwe Eze",
    patientId: "P-2025003",
    phoneNumber: "07034567890",
    date: "2025-04-22",
    time: "9:30 AM",
    treatmentGuide: "FEE FOR SERVICE",
    accumulatedTotalBill: 150000,
    amountPaid: 50000,
    staff: "Bayo Hammed",
  },
  {
    id: 3,
    patientName: "Emeka Okwuosa",
    patientId: "P-2025004",
    phoneNumber: "09045678901",
    date: "2025-05-15",
    time: "2:00 PM",
    treatmentGuide: "CONSULTATION",
    accumulatedTotalBill: 120000,
    amountPaid: 120000,
    staff: "Sarah Johnson",
  },
  {
    id: 4,
    patientName: "Olivia Brown",
    patientId: "P-2025005",
    phoneNumber: "08087654321",
    date: "2025-06-30",
    time: "10:45 AM",
    treatmentGuide: "CAPITATED",
    accumulatedTotalBill: 200000,
    amountPaid: 200000,
    staff: "James Smith",
  },
  {
    id: 5,
    patientName: "Aisha Bello",
    patientId: "P-2025006",
    phoneNumber: "07023456782",
    date: "2025-08-01",
    time: "11:00 AM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 50000,
    amountPaid: 50000,
    staff: "Mohammed Ali",
  },
  {
    id: 6,
    patientName: "Kwame Nkrumah",
    patientId: "P-2025007",
    phoneNumber: "09012345678",
    date: "2025-09-12",
    time: "1:30 PM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 300000,
    amountPaid: 300000,
    staff: "Sofia Ahmed",
  },
  {
    id: 7,
    patientName: "Fatima Khan",
    patientId: "P-2025008",
    phoneNumber: "08034561234",
    date: "2025-10-20",
    time: "3:15 PM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 75000,
    amountPaid: 75000,
    staff: "David Lee",
  },
  {
    id: 8,
    patientName: "Liam Neeson",
    patientId: "P-2025009",
    phoneNumber: "07098765432",
    date: "2025-11-05",
    time: "4:00 PM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 95000,
    amountPaid: 95000,
    staff: "Ella Fitzgerald",
  },
  {
    id: 9,
    patientName: "Sara Connor",
    patientId: "P-2025010",
    phoneNumber: "09023456789",
    date: "2025-12-15",
    time: "12:00 PM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 110000,
    amountPaid: 110000,
    staff: "Bruce Wayne",
  },
  {
    id: 10,
    patientName: "Tunde Bakare",
    patientId: "P-2025011",
    phoneNumber: "08056781234",
    date: "2025-12-18",
    time: "9:00 AM",
    treatmentGuide: "FEE FOR SERVICE",
    accumulatedTotalBill: 65000,
    amountPaid: 30000,
    staff: "Titilayo Olayinka",
  },
  {
    id: 11,
    patientName: "Ngozi Madueke",
    patientId: "P-2025012",
    phoneNumber: "07067890123",
    date: "2025-12-20",
    time: "10:30 AM",
    treatmentGuide: "CAPITATED",
    accumulatedTotalBill: 180000,
    amountPaid: 90000,
    staff: "Bayo Hammed",
  },
  {
    id: 12,
    patientName: "Amaka Eze",
    patientId: "P-2025013",
    phoneNumber: "09023456780",
    date: "2025-12-22",
    time: "2:45 PM",
    treatmentGuide: "CONSULTATION",
    accumulatedTotalBill: 45000,
    amountPaid: 45000,
    staff: "Sarah Johnson",
  },
  {
    id: 13,
    patientName: "Biodun Adeleke",
    patientId: "P-2025014",
    phoneNumber: "08034567891",
    date: "2025-12-24",
    time: "3:30 PM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 220000,
    amountPaid: 100000,
    staff: "James Smith",
  },
  {
    id: 14,
    patientName: "Funke Adesanya",
    patientId: "P-2025015",
    phoneNumber: "07045678902",
    date: "2025-12-26",
    time: "11:15 AM",
    treatmentGuide: "FEE FOR SERVICE",
    accumulatedTotalBill: 130000,
    amountPaid: 130000,
    staff: "Mohammed Ali",
  },
  {
    id: 15,
    patientName: "Uche Nwosu",
    patientId: "P-2025016",
    phoneNumber: "09056789013",
    date: "2025-12-28",
    time: "8:15 AM",
    treatmentGuide: "CAPITATED",
    accumulatedTotalBill: 90000,
    amountPaid: 45000,
    staff: "Sofia Ahmed",
  },
  {
    id: 16,
    patientName: "Yetunde Ogunleye",
    patientId: "P-2025017",
    phoneNumber: "08067890124",
    date: "2025-12-29",
    time: "1:00 PM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 310000,
    amountPaid: 200000,
    staff: "David Lee",
  },
  {
    id: 17,
    patientName: "Dapo Martins",
    patientId: "P-2025018",
    phoneNumber: "07078901235",
    date: "2025-12-30",
    time: "4:30 PM",
    treatmentGuide: "CONSULTATION",
    accumulatedTotalBill: 55000,
    amountPaid: 55000,
    staff: "Ella Fitzgerald",
  },
  {
    id: 18,
    patientName: "Tosin Okonkwo",
    patientId: "P-2025019",
    phoneNumber: "09089012346",
    date: "2025-12-31",
    time: "10:00 AM",
    treatmentGuide: "FEE FOR SERVICE",
    accumulatedTotalBill: 175000,
    amountPaid: 80000,
    staff: "Bruce Wayne",
  },
  {
    id: 19,
    patientName: "Kemi Oladipo",
    patientId: "P-2025020",
    phoneNumber: "08011234568",
    date: "2026-01-05",
    time: "9:45 AM",
    treatmentGuide: "PRIVATE",
    accumulatedTotalBill: 240000,
    amountPaid: 120000,
    staff: "Titilayo Olayinka",
  },
  {
    id: 20,
    patientName: "Chidi Okafor",
    patientId: "P-2025021",
    phoneNumber: "07012345679",
    date: "2026-01-10",
    time: "2:00 PM",
    treatmentGuide: "CAPITATED",
    accumulatedTotalBill: 68000,
    amountPaid: 68000,
    staff: "Bayo Hammed",
  },
];
