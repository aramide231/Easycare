import type { AttendanceRecord } from "./types";

// ─── Seed data (names from design screenshot) ─────────────────────────────────

const SEEDS: Omit<AttendanceRecord, "id" | "attendance">[] = [
  { name: "Alade Abiodun",    phone: "09060025311" },
  { name: "Bola Oriyomi",     phone: "07077825322" },
  { name: "Kemi Bankole",     phone: "08160655311" },
  { name: "Yemisi Ayuba",     phone: "07060655345" },
  { name: "Chinwe Eze",       phone: "07034567890" },
  { name: "Adeola Abimbola",  phone: "08023456789" },
  { name: "Abiola Adebayo A.", phone: "09045678901" },
  { name: "Funke Oladele",    phone: "08098765432" },
  { name: "Tunde Okafor",     phone: "07056781234" },
  { name: "Ngozi Chukwu",     phone: "09012345678" },
];

// Additional names to reach 630 rows

const EXTRA_FIRST = [
  "Amaka", "Chidi", "Emeka", "Fatima", "Gbenga",
  "Halima", "Ifeoma", "John", "Kabir", "Lola",
  "Musa", "Nkechi", "Olu", "Priscilla", "Qudus",
  "Rachael", "Seun", "Temi", "Uche", "Vivian",
  "Wale", "Xena", "Yinka", "Zara", "Adaeze",
  "Biodun", "Chinyere", "Dayo", "Ebuka", "Fola",
];

const EXTRA_LAST = [
  "Okonkwo", "Adeleke", "Ibrahim", "Musa", "Osei",
  "Nwosu", "Ojo", "Adeyemi", "Okafor", "Bello",
  "Afolabi", "Dike", "Eze", "Fajuyi", "Garba",
  "Hassan", "Idowu", "James", "Kalu", "Lawal",
  "Mba", "Nwachukwu", "Obi", "Pam", "Raji",
  "Salami", "Thomas", "Usman", "Voke", "Waziri",
];

const PHONE_PREFIXES = ["0701", "0802", "0902", "0806", "0916", "0703", "0813"];

/** Deterministic pseudo-random number in [0, 1) seeded by integer n */
function seededRand(n: number): number {
  const x = Math.sin(n + 1) * 10000;
  return x - Math.floor(x);
}

/** Generate a fake phone number deterministically from a seed index */
function fakePhone(seed: number): string {
  const prefix = PHONE_PREFIXES[Math.floor(seededRand(seed * 7) * PHONE_PREFIXES.length)];
  const suffix = String(Math.floor(seededRand(seed * 13) * 90_000_000 + 10_000_000)).slice(0, 7);
  return `${prefix}${suffix}`;
}

/** Generate attendance record for 31 days deterministically */
function buildAttendance(seed: number): Record<number, boolean> {
  const record: Record<number, boolean> = {};
  for (let day = 1; day <= 31; day++) {
    // ~80% attendance rate; deterministic per (seed, day) pair
    record[day] = seededRand(seed * 31 + day) > 0.2;
  }
  return record;
}

// ─── Factory ──────────────────────────────────────────────────────────────────

/**
 * Builds 630 attendance records deterministically.
 * The first 10 rows use the seed names from the design screenshot.
 * The remaining 620 rows are generated from EXTRA_FIRST × EXTRA_LAST combinations.
 */
export function buildAttendanceRecords(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];

  // Seed rows (10)
  SEEDS.forEach((seed, i) => {
    records.push({
      id: `att-seed-${i + 1}`,
      name: seed.name,
      phone: seed.phone,
      attendance: buildAttendance(i),
    });
  });

  // Generated rows (620)
  let rowIndex = SEEDS.length;
  outer: for (let fi = 0; fi < EXTRA_FIRST.length; fi++) {
    for (let li = 0; li < EXTRA_LAST.length; li++) {
      if (records.length >= 630) break outer;
      const seed = rowIndex;
      records.push({
        id: `att-gen-${rowIndex + 1}`,
        name: `${EXTRA_FIRST[fi]} ${EXTRA_LAST[li]}`,
        phone: fakePhone(seed),
        attendance: buildAttendance(seed),
      });
      rowIndex++;
    }
  }

  // Pad to exactly 630 if EXTRA combinations run short
  while (records.length < 630) {
    const seed = rowIndex;
    const fi = rowIndex % EXTRA_FIRST.length;
    const li = Math.floor(rowIndex / EXTRA_FIRST.length) % EXTRA_LAST.length;
    records.push({
      id: `att-pad-${rowIndex + 1}`,
      name: `${EXTRA_FIRST[fi]} ${EXTRA_LAST[li]}`,
      phone: fakePhone(seed + 1000),
      attendance: buildAttendance(seed + 1000),
    });
    rowIndex++;
  }

  return records;
}

export const ATTENDANCE_RECORDS: AttendanceRecord[] = buildAttendanceRecords();
