// ─── Types ─────────────────────────────────────────────────────────────────

export interface AccountReviewRecord {
  id: number;
  /** Display name */
  patientName: string;
  /** e.g. P-2025002 */
  patientId: string;
  /** e.g. 08023456789 */
  phoneNumber: string;
  /** ISO date string e.g. "2025-03-12" */
  date: string;
  /** e.g. "11:15 AM" */
  time: string;
  accumulatedTotalBill: number;
  amountPaid: number;
  outstandingBalance: number;
  staff: string;
}

// ─── Seed data ──────────────────────────────────────────────────────────────

export const ACCOUNT_REVIEW_PAGE_SIZE = 9;

export const mockAccountReviewRecords: AccountReviewRecord[] = [
  {
    id: 1,
    patientName: "Adeola Abimbola",
    patientId: "P-2025002",
    phoneNumber: "08023456789",
    date: "2025-03-12",
    time: "11:15 AM",
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    staff: "Bolaji Hassan",
  },
  {
    id: 2,
    patientName: "Chinwe Eze",
    patientId: "P-2025003",
    phoneNumber: "07034567890",
    date: "2025-04-22",
    time: "9:30 AM",
    accumulatedTotalBill: 200000,
    amountPaid: 150000,
    staff: "Sandra Benita",
  },
  {
    id: 3,
    patientName: "Femi Johnson",
    patientId: "P-2025004",
    phoneNumber: "09045678901",
    date: "2025-05-05",
    time: "3:00 PM",
    accumulatedTotalBill: 300000,
    amountPaid: 250000,
    staff: "Sandra Benita",
  },
  {
    id: 4,
    patientName: "Tolu Akinwunmi",
    patientId: "P-2025005",
    phoneNumber: "08056789012",
    date: "2025-06-15",
    time: "10:30 AM",
    accumulatedTotalBill: 150000,
    amountPaid: 120000,
    staff: "Ademoye Batife",
  },
  {
    id: 5,
    patientName: "Ngozi Madueke",
    patientId: "P-2025006",
    phoneNumber: "07067890123",
    date: "2025-07-28",
    time: "1:00 PM",
    accumulatedTotalBill: 250000,
    amountPaid: 200000,
    staff: "Bolaji Hassan",
  },
  {
    id: 6,
    patientName: "Emeka Nwankwo",
    patientId: "P-2025007",
    phoneNumber: "09078901234",
    date: "2025-08-20",
    time: "4:45 PM",
    accumulatedTotalBill: 400000,
    amountPaid: 350000,
    staff: "Sandra Benita",
  },
  {
    id: 7,
    patientName: "Simi Adeyemi",
    patientId: "P-2025008",
    phoneNumber: "08089012345",
    date: "2025-09-12",
    time: "2:15 PM",
    accumulatedTotalBill: 180000,
    amountPaid: 140000,
    staff: "Sandra Benita",
  },
  {
    id: 8,
    patientName: "Tunde Bakare",
    patientId: "P-2025009",
    phoneNumber: "07090123456",
    date: "2025-10-30",
    time: "11:00 AM",
    accumulatedTotalBill: 120000,
    amountPaid: 100000,
    staff: "Ademoye Batife",
  },
  {
    id: 9,
    patientName: "Zainab Ibrahim",
    patientId: "P-2025010",
    phoneNumber: "09001234567",
    date: "2025-11-18",
    time: "8:30 AM",
    accumulatedTotalBill: 350000,
    amountPaid: 300000,
    staff: "Bolaji Hassan",
  },
  // ── Additional rows for pagination demo ──────────────────────────────────
  {
    id: 10,
    patientName: "Kemi Oladipo",
    patientId: "P-2025011",
    phoneNumber: "08011234567",
    date: "2025-11-20",
    time: "9:00 AM",
    accumulatedTotalBill: 220000,
    amountPaid: 180000,
    staff: "Bolaji Hassan",
  },
  {
    id: 11,
    patientName: "Chidi Okafor",
    patientId: "P-2025012",
    phoneNumber: "07012345678",
    date: "2025-11-21",
    time: "10:45 AM",
    accumulatedTotalBill: 170000,
    amountPaid: 130000,
    staff: "Sandra Benita",
  },
  {
    id: 12,
    patientName: "Amaka Eze",
    patientId: "P-2025013",
    phoneNumber: "09023456789",
    date: "2025-11-22",
    time: "2:00 PM",
    accumulatedTotalBill: 290000,
    amountPaid: 240000,
    staff: "Ademoye Batife",
  },
  {
    id: 13,
    patientName: "Biodun Adeleke",
    patientId: "P-2025014",
    phoneNumber: "08034567890",
    date: "2025-11-23",
    time: "3:30 PM",
    accumulatedTotalBill: 130000,
    amountPaid: 110000,
    staff: "Bolaji Hassan",
  },
  {
    id: 14,
    patientName: "Funke Adesanya",
    patientId: "P-2025015",
    phoneNumber: "07045678901",
    date: "2025-11-24",
    time: "12:00 PM",
    accumulatedTotalBill: 450000,
    amountPaid: 400000,
    staff: "Sandra Benita",
  },
  {
    id: 15,
    patientName: "Uche Nwosu",
    patientId: "P-2025016",
    phoneNumber: "09056789012",
    date: "2025-11-25",
    time: "8:15 AM",
    accumulatedTotalBill: 160000,
    amountPaid: 140000,
    staff: "Ademoye Batife",
  },
  {
    id: 16,
    patientName: "Yetunde Ogunleye",
    patientId: "P-2025017",
    phoneNumber: "08067890123",
    date: "2025-11-26",
    time: "1:30 PM",
    accumulatedTotalBill: 310000,
    amountPaid: 270000,
    staff: "Bolaji Hassan",
  },
  {
    id: 17,
    patientName: "Dapo Martins",
    patientId: "P-2025018",
    phoneNumber: "07078901234",
    date: "2025-11-27",
    time: "4:00 PM",
    accumulatedTotalBill: 190000,
    amountPaid: 160000,
    staff: "Sandra Benita",
  },
  {
    id: 18,
    patientName: "Tosin Okonkwo",
    patientId: "P-2025019",
    phoneNumber: "09089012345",
    date: "2025-11-28",
    time: "10:00 AM",
    accumulatedTotalBill: 270000,
    amountPaid: 220000,
    staff: "Ademoye Batife",
  },
];
