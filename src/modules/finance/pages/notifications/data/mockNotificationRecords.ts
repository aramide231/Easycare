// ─── Types ─────────────────────────────────────────────────────────────────

/**
 * INCOMING / TYPE and PATIENT TYPE columns share the same badge set.
 * Same union used in Payment History and Pre-Authorization pages.
 */
export type NotificationBadgeType = "COMPANY" | "PRIVATE" | "STAFF" | "HMO";

export interface NotificationRecord {
  id: number;
  /** INCOMING / TYPE badge — the notification source/category */
  incomingType: NotificationBadgeType;
  /** Patient display name e.g. "Adeola Abimbola" */
  patientName: string;
  /** e.g. "P-2025002" */
  patientId: string;
  /** e.g. "08023456789" */
  phoneNumber: string;
  /** ISO date string e.g. "2025-03-12" */
  date: string;
  /** e.g. "11:15 AM" */
  time: string;
  /** PATIENT TYPE badge */
  patientType: NotificationBadgeType;
  /** Staff who sent the notification */
  senderName: string;
}

// ─── Constants ──────────────────────────────────────────────────────────────

export const NOTIFICATIONS_PAGE_SIZE = 9;

// ─── Seed data ──────────────────────────────────────────────────────────────

export const mockNotificationRecords: NotificationRecord[] = [
  {
    id: 1,
    incomingType: "COMPANY",
    patientName: "Adeola Abimbola",
    patientId: "P-2025002",
    phoneNumber: "08023456789",
    date: "2025-03-12",
    time: "11:15 AM",
    patientType: "COMPANY",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 2,
    incomingType: "PRIVATE",
    patientName: "Chinwe Eze",
    patientId: "P-2025003",
    phoneNumber: "07034567890",
    date: "2025-04-22",
    time: "9:30 AM",
    patientType: "PRIVATE",
    senderName: "Bayo Hammed",
  },
  {
    id: 3,
    incomingType: "STAFF",
    patientName: "Dayo Ogunbiyi",
    patientId: "P-2025004",
    phoneNumber: "09045678901",
    date: "2025-03-18",
    time: "8:45 AM",
    patientType: "COMPANY",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 4,
    incomingType: "STAFF",
    patientName: "Emeka Okafor",
    patientId: "P-2025005",
    phoneNumber: "08056789012",
    date: "2025-04-25",
    time: "7:00 AM",
    patientType: "HMO",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 5,
    incomingType: "PRIVATE",
    patientName: "Ifeanyi Okoro",
    patientId: "P-2025006",
    phoneNumber: "05067890123",
    date: "2025-03-30",
    time: "10:00 AM",
    patientType: "COMPANY",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 6,
    incomingType: "PRIVATE",
    patientName: "Kehinde Afolabi",
    patientId: "P-2025007",
    phoneNumber: "04078901234",
    date: "2025-04-14",
    time: "6:15 AM",
    patientType: "PRIVATE",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 7,
    incomingType: "HMO",
    patientName: "Kehinde Afolabi",
    patientId: "P-2025001",
    phoneNumber: "09012345678",
    date: "2025-01-29",
    time: "5:30 PM",
    patientType: "COMPANY",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 8,
    incomingType: "COMPANY",
    patientName: "Toluwa Afolabi",
    patientId: "P-2025001",
    phoneNumber: "09012345678",
    date: "2025-02-11",
    time: "3:00 PM",
    patientType: "COMPANY",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 9,
    incomingType: "COMPANY",
    patientName: "Toluwa Afolabi",
    patientId: "P-2025001",
    phoneNumber: "09012345678",
    date: "2025-03-20",
    time: "2:45 PM",
    patientType: "PRIVATE",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 10,
    incomingType: "PRIVATE",
    patientName: "Fatima Khan",
    patientId: "P-2025008",
    phoneNumber: "08034561234",
    date: "2025-04-05",
    time: "9:00 AM",
    patientType: "PRIVATE",
    senderName: "Bayo Hammed",
  },
  {
    id: 11,
    incomingType: "HMO",
    patientName: "Kwame Nkrumah",
    patientId: "P-2025009",
    phoneNumber: "09012345678",
    date: "2025-04-10",
    time: "2:30 PM",
    patientType: "HMO",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 12,
    incomingType: "STAFF",
    patientName: "Sara Connor",
    patientId: "P-2025010",
    phoneNumber: "09023456789",
    date: "2025-04-15",
    time: "10:00 AM",
    patientType: "STAFF",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 13,
    incomingType: "COMPANY",
    patientName: "Liam Neeson",
    patientId: "P-2025011",
    phoneNumber: "07098765432",
    date: "2025-05-02",
    time: "1:45 PM",
    patientType: "COMPANY",
    senderName: "Bayo Hammed",
  },
  {
    id: 14,
    incomingType: "PRIVATE",
    patientName: "Biodun Adeleke",
    patientId: "P-2025012",
    phoneNumber: "08034567891",
    date: "2025-05-18",
    time: "3:15 PM",
    patientType: "PRIVATE",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 15,
    incomingType: "HMO",
    patientName: "Ngozi Madueke",
    patientId: "P-2025013",
    phoneNumber: "07067890123",
    date: "2025-06-01",
    time: "8:30 AM",
    patientType: "HMO",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 16,
    incomingType: "STAFF",
    patientName: "Tunde Bakare",
    patientId: "P-2025014",
    phoneNumber: "08056781234",
    date: "2025-06-14",
    time: "11:00 AM",
    patientType: "STAFF",
    senderName: "Bayo Hammed",
  },
  {
    id: 17,
    incomingType: "COMPANY",
    patientName: "Yetunde Ogunleye",
    patientId: "P-2025015",
    phoneNumber: "08067890124",
    date: "2025-07-07",
    time: "4:00 PM",
    patientType: "COMPANY",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 18,
    incomingType: "PRIVATE",
    patientName: "Dapo Martins",
    patientId: "P-2025016",
    phoneNumber: "07078901235",
    date: "2025-07-22",
    time: "12:30 PM",
    patientType: "PRIVATE",
    senderName: "Titilayo Olayinka",
  },
  {
    id: 19,
    incomingType: "HMO",
    patientName: "Amaka Eze",
    patientId: "P-2025017",
    phoneNumber: "09023456780",
    date: "2025-08-09",
    time: "9:45 AM",
    patientType: "HMO",
    senderName: "Bayo Hammed",
  },
  {
    id: 20,
    incomingType: "STAFF",
    patientName: "Uche Nwosu",
    patientId: "P-2025018",
    phoneNumber: "09056789013",
    date: "2025-08-30",
    time: "2:00 PM",
    patientType: "COMPANY",
    senderName: "Titilayo Olayinka",
  },
];
