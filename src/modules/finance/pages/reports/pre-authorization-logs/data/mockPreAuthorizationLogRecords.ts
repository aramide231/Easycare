// ─── Types ─────────────────────────────────────────────────────────────────

/** Outlined badge in the PX-TYPE column — same set as Payment History. */
export type PreAuthPxType = "PRIVATE" | "STAFF" | "HMO" | "COMPANY";

/**
 * PRE-AUTH TYPE column — colored dot + label inside a light pill.
 * Colors observed in the design:
 *   Medication    → green dot  + green pill
 *   Investigation → purple dot + purple pill
 *   Procedure     → orange dot + orange pill
 *   Immunization  → purple dot + purple pill
 *   Consultation  → blue dot   + blue pill
 */
export type PreAuthType =
  | "Medication"
  | "Investigation"
  | "Procedure"
  | "Immunization"
  | "Consultation";

export interface PreAuthorizationLogRecord {
  id: number;
  /** Display name e.g. "Alade Abiodun" */
  patientName: string;
  /** e.g. "MSH/1088" */
  patientId: string;
  /** e.g. "08160655311" */
  phoneNumber: string;
  /** ISO date string e.g. "2025-03-12" */
  date: string;
  /** e.g. "11:15 AM" */
  time: string;
  pxType: PreAuthPxType;
  /** HMO provider name e.g. "Axa Mansard" */
  hmoName: string;
  preAuthType: PreAuthType;
  /** Short uppercase audit code e.g. "STRELA" */
  preAuditCode: string;
  staff: string;
}

// ─── Constants ──────────────────────────────────────────────────────────────

export const PRE_AUTHORIZATION_LOGS_PAGE_SIZE = 9;

// ─── Seed data ──────────────────────────────────────────────────────────────

export const mockPreAuthorizationLogRecords: PreAuthorizationLogRecord[] = [
  {
    id: 1,
    patientName: "Alade Abiodun",
    patientId: "MSH/1088",
    phoneNumber: "08160655311",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "PRIVATE",
    hmoName: "Axa Mansard",
    preAuthType: "Medication",
    preAuditCode: "STRELA",
    staff: "Titilayo Olayinka",
  },
  {
    id: 2,
    patientName: "Bola Oriyomi",
    patientId: "SUNU/1088",
    phoneNumber: "07077825322",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "STAFF",
    hmoName: "SUNU Health",
    preAuthType: "Investigation",
    preAuditCode: "1DRE29",
    staff: "Titilayo Olayinka",
  },
  {
    id: 3,
    patientName: "Kemi Bankole",
    patientId: "MSH/1088",
    phoneNumber: "08160655311",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "HMO",
    hmoName: "Leadway",
    preAuthType: "Procedure",
    preAuditCode: "XCVB3Y",
    staff: "Titilayo Olayinka",
  },
  {
    id: 4,
    patientName: "Yemisi Ayuba",
    patientId: "MSH/1088",
    phoneNumber: "07060655345",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "COMPANY",
    hmoName: "Avon",
    preAuthType: "Immunization",
    preAuditCode: "UILLUX",
    staff: "Titilayo Olayinka",
  },
  {
    id: 5,
    patientName: "Chinwe Eze",
    patientId: "MSH/1088",
    phoneNumber: "07034567890",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "PRIVATE",
    hmoName: "Reliance",
    preAuthType: "Medication",
    preAuditCode: "ULV34Y",
    staff: "Titilayo Olayinka",
  },
  {
    id: 6,
    patientName: "Adeola Abimbola",
    patientId: "MSH/1088",
    phoneNumber: "08023456789",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "COMPANY",
    hmoName: "Roding",
    preAuthType: "Investigation",
    preAuditCode: "78HT6i",
    staff: "Titilayo Olayinka",
  },
  {
    id: 7,
    patientName: "Abiola Adebayo A.",
    patientId: "MSH/1088",
    phoneNumber: "09045678901",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "HMO",
    hmoName: "SUNU Health",
    preAuthType: "Procedure",
    preAuditCode: "1DRE29",
    staff: "Titilayo Olayinka",
  },
  {
    id: 8,
    patientName: "Akande Yakubu",
    patientId: "MSH/1088",
    phoneNumber: "09045678901",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "PRIVATE",
    hmoName: "Axa Mansard",
    preAuthType: "Consultation",
    preAuditCode: "STRELA",
    staff: "Titilayo Olayinka",
  },
  {
    id: 9,
    patientName: "Emeka Okwuosa",
    patientId: "MSH/1088",
    phoneNumber: "09045678901",
    date: "2025-03-12",
    time: "11:15 AM",
    pxType: "HMO",
    hmoName: "Reliance",
    preAuthType: "Immunization",
    preAuditCode: "XCVB3Y",
    staff: "Titilayo Olayinka",
  },
  {
    id: 10,
    patientName: "Funke Adesanya",
    patientId: "MSH/1089",
    phoneNumber: "07045678902",
    date: "2025-04-05",
    time: "9:30 AM",
    pxType: "STAFF",
    hmoName: "Hygeia",
    preAuthType: "Medication",
    preAuditCode: "HYG44X",
    staff: "Titilayo Olayinka",
  },
  {
    id: 11,
    patientName: "Tunde Bakare",
    patientId: "MSH/1090",
    phoneNumber: "08056781234",
    date: "2025-04-10",
    time: "10:00 AM",
    pxType: "PRIVATE",
    hmoName: "Axa Mansard",
    preAuthType: "Procedure",
    preAuditCode: "AXA91B",
    staff: "Titilayo Olayinka",
  },
  {
    id: 12,
    patientName: "Ngozi Madueke",
    patientId: "MSH/1091",
    phoneNumber: "07067890123",
    date: "2025-04-15",
    time: "2:00 PM",
    pxType: "HMO",
    hmoName: "Leadway",
    preAuthType: "Investigation",
    preAuditCode: "LDW22Z",
    staff: "Titilayo Olayinka",
  },
  {
    id: 13,
    patientName: "Biodun Adeleke",
    patientId: "MSH/1092",
    phoneNumber: "08034567891",
    date: "2025-05-02",
    time: "11:45 AM",
    pxType: "COMPANY",
    hmoName: "Avon",
    preAuthType: "Consultation",
    preAuditCode: "AVN77C",
    staff: "Titilayo Olayinka",
  },
  {
    id: 14,
    patientName: "Dapo Martins",
    patientId: "MSH/1093",
    phoneNumber: "07078901235",
    date: "2025-05-18",
    time: "3:15 PM",
    pxType: "HMO",
    hmoName: "SUNU Health",
    preAuthType: "Immunization",
    preAuditCode: "SNU55D",
    staff: "Titilayo Olayinka",
  },
  {
    id: 15,
    patientName: "Amaka Eze",
    patientId: "MSH/1094",
    phoneNumber: "09023456780",
    date: "2025-06-01",
    time: "8:30 AM",
    pxType: "PRIVATE",
    hmoName: "Reliance",
    preAuthType: "Medication",
    preAuditCode: "REL88E",
    staff: "Titilayo Olayinka",
  },
  {
    id: 16,
    patientName: "Uche Nwosu",
    patientId: "MSH/1095",
    phoneNumber: "09056789013",
    date: "2025-06-14",
    time: "1:00 PM",
    pxType: "STAFF",
    hmoName: "Roding",
    preAuthType: "Procedure",
    preAuditCode: "ROD33F",
    staff: "Titilayo Olayinka",
  },
  {
    id: 17,
    patientName: "Yetunde Ogunleye",
    patientId: "MSH/1096",
    phoneNumber: "08067890124",
    date: "2025-07-07",
    time: "4:00 PM",
    pxType: "COMPANY",
    hmoName: "Hygeia",
    preAuthType: "Investigation",
    preAuditCode: "HYG11G",
    staff: "Titilayo Olayinka",
  },
  {
    id: 18,
    patientName: "Kemi Oladipo",
    patientId: "MSH/1097",
    phoneNumber: "08011234568",
    date: "2025-07-22",
    time: "12:30 PM",
    pxType: "HMO",
    hmoName: "Axa Mansard",
    preAuthType: "Consultation",
    preAuditCode: "AXA66H",
    staff: "Titilayo Olayinka",
  },
  {
    id: 19,
    patientName: "Liam Neeson",
    patientId: "MSH/1098",
    phoneNumber: "07098765432",
    date: "2025-08-09",
    time: "9:45 AM",
    pxType: "PRIVATE",
    hmoName: "Leadway",
    preAuthType: "Immunization",
    preAuditCode: "LDW99I",
    staff: "Titilayo Olayinka",
  },
  {
    id: 20,
    patientName: "Sara Connor",
    patientId: "MSH/1099",
    phoneNumber: "09023456789",
    date: "2025-08-30",
    time: "2:00 PM",
    pxType: "COMPANY",
    hmoName: "Reliance",
    preAuthType: "Medication",
    preAuditCode: "REL44J",
    staff: "Titilayo Olayinka",
  },
];
