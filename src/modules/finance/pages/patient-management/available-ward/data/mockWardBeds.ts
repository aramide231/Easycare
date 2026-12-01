// ─── Types ────────────────────────────────────────────────────────────────────

export type WardStatus = "AVAILABLE" | "NOT AVAILABLE";

export interface WardBed {
  id: number;
  wardBedName: string;
  wardBedNumber: string;
  amount: number;
  status: WardStatus;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const WARD_BEDS_PAGE_SIZE = 9;

// ─── Seed data ────────────────────────────────────────────────────────────────

export const mockWardBeds: WardBed[] = [
  {
    id: 1,
    wardBedName: "Children Ward",
    wardBedNumber: "Bed 1",
    amount: 7500,
    status: "AVAILABLE",
  },
  {
    id: 2,
    wardBedName: "Children Ward",
    wardBedNumber: "Bed 2",
    amount: 7500,
    status: "NOT AVAILABLE",
  },
  {
    id: 3,
    wardBedName: "Children Ward 2",
    wardBedNumber: "Bed 3",
    amount: 7500,
    status: "NOT AVAILABLE",
  },
  {
    id: 4,
    wardBedName: "Executive Room 1",
    wardBedNumber: "Bed 1",
    amount: 30000,
    status: "AVAILABLE",
  },
  {
    id: 5,
    wardBedName: "General Male Ward 1",
    wardBedNumber: "Bed 1",
    amount: 15000,
    status: "AVAILABLE",
  },
  {
    id: 6,
    wardBedName: "General Male Ward 1",
    wardBedNumber: "Bed 2",
    amount: 15000,
    status: "AVAILABLE",
  },
  {
    id: 7,
    wardBedName: "General Female Ward 1",
    wardBedNumber: "Bed 2",
    amount: 15000,
    status: "AVAILABLE",
  },
  {
    id: 8,
    wardBedName: "Semi Private Ward 1",
    wardBedNumber: "Bed 1",
    amount: 20000,
    status: "NOT AVAILABLE",
  },
  {
    id: 9,
    wardBedName: "Semi Private Ward 2",
    wardBedNumber: "Bed 2",
    amount: 20000,
    status: "AVAILABLE",
  },
  {
    id: 10,
    wardBedName: "General Female Ward 1",
    wardBedNumber: "Bed 3",
    amount: 15000,
    status: "AVAILABLE",
  },
  {
    id: 11,
    wardBedName: "General Female Ward 2",
    wardBedNumber: "Bed 1",
    amount: 15000,
    status: "NOT AVAILABLE",
  },
  {
    id: 12,
    wardBedName: "General Female Ward 2",
    wardBedNumber: "Bed 2",
    amount: 15000,
    status: "AVAILABLE",
  },
  {
    id: 13,
    wardBedName: "Executive Room 2",
    wardBedNumber: "Bed 1",
    amount: 30000,
    status: "AVAILABLE",
  },
  {
    id: 14,
    wardBedName: "Executive Room 2",
    wardBedNumber: "Bed 2",
    amount: 30000,
    status: "NOT AVAILABLE",
  },
  {
    id: 15,
    wardBedName: "Semi Private Ward 3",
    wardBedNumber: "Bed 1",
    amount: 20000,
    status: "AVAILABLE",
  },
  {
    id: 16,
    wardBedName: "Semi Private Ward 3",
    wardBedNumber: "Bed 2",
    amount: 20000,
    status: "AVAILABLE",
  },
  {
    id: 17,
    wardBedName: "ICU Ward",
    wardBedNumber: "Bed 1",
    amount: 80000,
    status: "NOT AVAILABLE",
  },
  {
    id: 18,
    wardBedName: "ICU Ward",
    wardBedNumber: "Bed 2",
    amount: 80000,
    status: "NOT AVAILABLE",
  },
  {
    id: 19,
    wardBedName: "Maternity Ward",
    wardBedNumber: "Bed 1",
    amount: 15000,
    status: "AVAILABLE",
  },
  {
    id: 20,
    wardBedName: "Maternity Ward",
    wardBedNumber: "Bed 2",
    amount: 15000,
    status: "AVAILABLE",
  },
  {
    id: 21,
    wardBedName: "Maternity Ward",
    wardBedNumber: "Bed 3",
    amount: 15000,
    status: "NOT AVAILABLE",
  },
  {
    id: 22,
    wardBedName: "Children Ward 3",
    wardBedNumber: "Bed 1",
    amount: 7500,
    status: "AVAILABLE",
  },
  {
    id: 23,
    wardBedName: "Children Ward 3",
    wardBedNumber: "Bed 2",
    amount: 7500,
    status: "AVAILABLE",
  },
];
