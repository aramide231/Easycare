import {
  formatPatientId,
  formatLogDate,
  formatLogTime,
  dateAtDaysAgo,
} from "@/lib/dateTime";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExpenditureMode = "CASH" | "TRF";

export type ExpenditureEntry = {
  id: number;
  recipientName: string;
  recipientPhone: string;
  recipientId: string;
  date: string;
  time: string;
  amountPaid: number;
  narration: string;
  mode: ExpenditureMode;
  staff: string;
};

// ─── History entry used in the profile summary card ──────────────────────────

export type ExpenditureHistoryItem = {
  amount: number;
  date: string;
  mode: ExpenditureMode;
};

// ─── Seed data (mirrors the image exactly for the first 5 rows) ───────────────

type SeedRow = Omit<ExpenditureEntry, "id" | "recipientId" | "date" | "time">;

const SEED: SeedRow[] = [
  {
    recipientName: "Ayo Balogun",
    recipientPhone: "08098765432",
    amountPaid: 10000.0,
    narration: "Transport for Ikorodu Office Inspection",
    mode: "CASH",
    staff: "Titilayo Olayinka",
  },
  {
    recipientName: "Chinonso Okeke",
    recipientPhone: "08098765432",
    amountPaid: 25000.0,
    narration: "Feeding for labours at the Ikeja Site",
    mode: "TRF",
    staff: "Titilayo Olayinka",
  },
  {
    recipientName: "Emeka Nwosu",
    recipientPhone: "08123456789",
    amountPaid: 15000.0,
    narration: "Equipment rental for the site",
    mode: "TRF",
    staff: "Titilayo Olayinka",
  },
  {
    recipientName: "Fatimah Abdullahi",
    recipientPhone: "08092345678",
    amountPaid: 40000.0,
    narration: "Materials purchase for construction",
    mode: "TRF",
    staff: "Titilayo Olayinka",
  },
  {
    recipientName: "Bola Adeyemi",
    recipientPhone: "08093456789",
    amountPaid: 5000.0,
    narration: "Site cleaning services",
    mode: "CASH",
    staff: "Titilayo Olayinka",
  },
  {
    recipientName: "Seun Adeleke",
    recipientPhone: "08076543210",
    amountPaid: 8500.0,
    narration: "Diesel supply for generator",
    mode: "CASH",
    staff: "Titilayo Olayinka",
  },
  {
    recipientName: "Chiamaka Eze",
    recipientPhone: "08065432109",
    amountPaid: 12000.0,
    narration: "Office supplies procurement",
    mode: "TRF",
    staff: "Titilayo Olayinka",
  },
  {
    recipientName: "Mustapha Lawal",
    recipientPhone: "08054321098",
    amountPaid: 30000.0,
    narration: "Plumbing repairs at branch office",
    mode: "TRF",
    staff: "Titilayo Olayinka",
  },
];

// ─── Builder ──────────────────────────────────────────────────────────────────

export const EXPENDITURE_PAGE_SIZE = 7;
export const MOCK_EXPENDITURE_TOTAL = 20;

export function buildMockExpenditures(): ExpenditureEntry[] {
  const records: ExpenditureEntry[] = [];

  for (let i = 0; i < MOCK_EXPENDITURE_TOTAL; i++) {
    const seed = SEED[i % SEED.length];
    const daysAgo = Math.floor(i / 2);
    const hours = 10 + (i % 8);
    const mins = 5 + (i % 55);
    const date = dateAtDaysAgo(daysAgo, hours, mins);

    records.push({
      ...seed,
      id: i + 1,
      recipientId: formatPatientId(800 + i),
      amountPaid: i < SEED.length ? seed.amountPaid : seed.amountPaid + i * 200,
      date: formatLogDate(date),
      time: formatLogTime(date),
    });
  }

  return records;
}

// ─── Profile card history (derived from first recipient "Ayo Balogun") ────────

export const AYO_BALOGUN_HISTORY: ExpenditureHistoryItem[] = [
  { amount: 10000.0, date: "15-Feb-2025", mode: "CASH" },
  { amount: 20000.0, date: "10-Feb-2025", mode: "TRF" },
  { amount: 30000.0, date: "20-Jan-2023", mode: "TRF" },
  { amount: 5500.0, date: "30-Dec-2022", mode: "CASH" },
];
