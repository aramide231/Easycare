// ─── Types ─────────────────────────────────────────────────────────────────

export type InvoiceTreatmentGuide =
  | "PRIVATE"
  | "FEE FOR SERVICE"
  | "CONSULTATION"
  | "CAPITATED";

export interface InvoiceLogRecord {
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
  /** Zero-padded 6-digit invoice number e.g. "000001" */
  invoiceNo: string;
  treatmentGuide: InvoiceTreatmentGuide;
  amountPaid: number;
  staff: string;
}

// ─── Constants ──────────────────────────────────────────────────────────────

export const INVOICE_LOGS_PAGE_SIZE = 9;

// ─── Seed data ──────────────────────────────────────────────────────────────

export const mockInvoiceLogRecords: InvoiceLogRecord[] = [
  {
    id: 1,
    patientName: "Adeola Abimbola",
    patientId: "P-2025002",
    phoneNumber: "08023456789",
    date: "2025-03-12",
    time: "11:15 AM",
    invoiceNo: "000001",
    treatmentGuide: "PRIVATE",
    amountPaid: 80000,
    staff: "Titilayo Olayinka",
  },
  {
    id: 2,
    patientName: "Chinwe Eze",
    patientId: "P-2025003",
    phoneNumber: "07034567890",
    date: "2025-04-22",
    time: "9:30 AM",
    invoiceNo: "000002",
    treatmentGuide: "FEE FOR SERVICE",
    amountPaid: 150000,
    staff: "Bayo Hammed",
  },
  {
    id: 3,
    patientName: "Emeka Okwuosa",
    patientId: "P-2025004",
    phoneNumber: "09045678901",
    date: "2025-05-15",
    time: "2:00 PM",
    invoiceNo: "000003",
    treatmentGuide: "CONSULTATION",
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
    invoiceNo: "000004",
    treatmentGuide: "CAPITATED",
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
    invoiceNo: "000005",
    treatmentGuide: "PRIVATE",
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
    invoiceNo: "000006",
    treatmentGuide: "PRIVATE",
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
    invoiceNo: "000007",
    treatmentGuide: "PRIVATE",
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
    invoiceNo: "000008",
    treatmentGuide: "PRIVATE",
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
    invoiceNo: "000009",
    treatmentGuide: "PRIVATE",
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
    invoiceNo: "000010",
    treatmentGuide: "FEE FOR SERVICE",
    amountPaid: 65000,
    staff: "Titilayo Olayinka",
  },
  {
    id: 11,
    patientName: "Ngozi Madueke",
    patientId: "P-2025012",
    phoneNumber: "07067890123",
    date: "2025-12-20",
    time: "10:30 AM",
    invoiceNo: "000011",
    treatmentGuide: "CAPITATED",
    amountPaid: 180000,
    staff: "Bayo Hammed",
  },
  {
    id: 12,
    patientName: "Amaka Eze",
    patientId: "P-2025013",
    phoneNumber: "09023456780",
    date: "2025-12-22",
    time: "2:45 PM",
    invoiceNo: "000012",
    treatmentGuide: "CONSULTATION",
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
    invoiceNo: "000013",
    treatmentGuide: "PRIVATE",
    amountPaid: 220000,
    staff: "James Smith",
  },
  {
    id: 14,
    patientName: "Funke Adesanya",
    patientId: "P-2025015",
    phoneNumber: "07045678902",
    date: "2025-12-26",
    time: "11:15 AM",
    invoiceNo: "000014",
    treatmentGuide: "FEE FOR SERVICE",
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
    invoiceNo: "000015",
    treatmentGuide: "CAPITATED",
    amountPaid: 90000,
    staff: "Sofia Ahmed",
  },
  {
    id: 16,
    patientName: "Yetunde Ogunleye",
    patientId: "P-2025017",
    phoneNumber: "08067890124",
    date: "2025-12-29",
    time: "1:00 PM",
    invoiceNo: "000016",
    treatmentGuide: "PRIVATE",
    amountPaid: 310000,
    staff: "David Lee",
  },
  {
    id: 17,
    patientName: "Dapo Martins",
    patientId: "P-2025018",
    phoneNumber: "07078901235",
    date: "2025-12-30",
    time: "4:30 PM",
    invoiceNo: "000017",
    treatmentGuide: "CONSULTATION",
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
    invoiceNo: "000018",
    treatmentGuide: "FEE FOR SERVICE",
    amountPaid: 175000,
    staff: "Bruce Wayne",
  },
  {
    id: 19,
    patientName: "Kemi Oladipo",
    patientId: "P-2025020",
    phoneNumber: "08011234568",
    date: "2026-01-05",
    time: "9:45 AM",
    invoiceNo: "000019",
    treatmentGuide: "PRIVATE",
    amountPaid: 240000,
    staff: "Titilayo Olayinka",
  },
  {
    id: 20,
    patientName: "Chidi Okafor",
    patientId: "P-2025021",
    phoneNumber: "07012345679",
    date: "2026-01-10",
    time: "2:00 PM",
    invoiceNo: "000020",
    treatmentGuide: "CAPITATED",
    amountPaid: 68000,
    staff: "Bayo Hammed",
  },
];
