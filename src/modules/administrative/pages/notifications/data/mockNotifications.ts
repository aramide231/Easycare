import type { Notification } from "./types";

// ─── Shared constants ─────────────────────────────────────────────────────────

const DATE = "12-Feb-2025";
const TIME = "11:15 AM";

const INCOMING_VARIANTS = [
  "CASHIER",
  "CLINICIAN",
  "SONOGRAPHER",
  "NURSE",
  "FRONT DESK OFFICER",
] as const;

const REQUEST_TYPES = [
  "SIGN-UP",
  "DELETE REQUEST",
  "REPORT DOWN",
  "PAYMENT",
] as const;

const OTP_CODES = ["STRELA", "VORTEX", "MAXION", "BRISKA", "ZEPHYR"] as const;

const FIRST_NAMES = [
  "Alade", "Bola", "Kemi", "Yemisi", "Chinwe", "Adeola", "Abiola",
  "Emeka", "Funke", "Tunde", "Ngozi", "Chidi", "Fatima", "Olumide",
];
const LAST_NAMES = [
  "Abiodun", "Oriyomi", "Bankole", "Ayuba", "Eze", "Abimbola", "Adebayo A.",
  "Nwankwo", "Okonkwo", "Bello", "Ibrahim", "Musa", "Adeyemi", "Chukwu",
];

// ─── Seed rows — exact names/values from design screenshot ───────────────────

const SEED: Notification[] = [
  {
    id: 1,
    incoming: "CASHIER",
    name: "Alade Abiodun",
    phone: "09060025311",
    requestType: "SIGN-UP",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 2,
    incoming: "CLINICIAN",
    name: "Bola Oriyomi",
    phone: "07077825322",
    requestType: "DELETE REQUEST",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 3,
    incoming: "SONOGRAPHER",
    name: "Kemi Bankole",
    phone: "08160655311",
    requestType: "REPORT DOWN",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 4,
    incoming: "NURSE",
    name: "Yemisi Ayuba",
    phone: "07060655345",
    requestType: "PAYMENT",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 5,
    incoming: "FRONT DESK OFFICER",
    name: "Chinwe Eze",
    phone: "07034567890",
    requestType: "DELETE REQUEST",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 6,
    incoming: "CASHIER",
    name: "Adeola Abimbola",
    phone: "08023456789",
    requestType: "SIGN-UP",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 7,
    incoming: "CLINICIAN",
    name: "Abiola Adebayo A.",
    phone: "09045678901",
    requestType: "PAYMENT",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 8,
    incoming: "CLINICIAN",
    name: "Abiola Adebayo A.",
    phone: "09045678901",
    requestType: "PAYMENT",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
  {
    id: 9,
    incoming: "CLINICIAN",
    name: "Abiola Adebayo A.",
    phone: "09045678901",
    requestType: "PAYMENT",
    date: DATE,
    time: TIME,
    otp: "STRELA",
  },
];

/** Total rows — 9 per page × 70 pages to match the pagination in the design. */
export const NOTIFICATIONS_TOTAL = 630;

export function buildNotifications(): Notification[] {
  const rows: Notification[] = [...SEED];

  for (let id = SEED.length + 1; id <= NOTIFICATIONS_TOTAL; id++) {
    const firstName = FIRST_NAMES[id % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(id + 2) % LAST_NAMES.length];
    const phone = `0${String(90000000000 + id).slice(-10)}`;

    rows.push({
      id,
      incoming: INCOMING_VARIANTS[id % INCOMING_VARIANTS.length],
      name: `${firstName} ${lastName}`,
      phone,
      requestType: REQUEST_TYPES[id % REQUEST_TYPES.length],
      date: DATE,
      time: TIME,
      otp: OTP_CODES[id % OTP_CODES.length],
    });
  }

  return rows;
}
