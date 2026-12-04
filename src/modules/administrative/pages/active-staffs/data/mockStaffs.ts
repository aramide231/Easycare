import type { ActiveStaff } from "./types";

// ─── Seed rows — exact names from design screenshot ──────────────────────────

const DEPARTMENTS = [
  "Clinical",
  "Records",
  "Radiology",
  "Nursing",
  "Pharmacy",
  "Laboratory",
  "Administration",
] as const;

const ROLES = [
  "General Practitioner",
  "Front-Desk Officer",
  "Sonographer",
  "Nurse",
  "Pharmacist",
  "Lab Technician",
  "Administrator",
] as const;

const FIRST_NAMES = [
  "Alade",
  "Bola",
  "Kemi",
  "Yemisi",
  "Chinwe",
  "Adeola",
  "Abiola",
  "Emeka",
  "Funke",
  "Tunde",
  "Ngozi",
  "Chidi",
  "Fatima",
  "Olumide",
  "Grace",
  "Samuel",
];

const LAST_NAMES = [
  "Abiodun",
  "Oriyomi",
  "Bankole",
  "Ayuba",
  "Eze",
  "Abimbola",
  "Adebayo",
  "Nwankwo",
  "Okonkwo",
  "Bello",
  "Ibrahim",
  "Musa",
  "Adeyemi",
  "Chukwu",
  "Okafor",
  "Yusuf",
];

const PHONES = [
  "09060025311",
  "07077825322",
  "08160655311",
  "07060655345",
  "07034567890",
  "08023456789",
  "09045678901",
];

// Fixed date/time matching the design screenshot
const LOGIN_DATE = "12-Feb-2025";
const LOGIN_TIME = "11:15 AM";

/** Seed rows that exactly match the 9 rows shown in the design. */
const SEED: ActiveStaff[] = [
  {
    id: 1,
    name: "Alade Abiodun",
    phone: "09060025311",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Female",
    department: "Clinical",
    role: "General Practitioner",
  },
  {
    id: 2,
    name: "Bola Oriyomi",
    phone: "07077825322",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Male",
    department: "Records",
    role: "Front-Desk Officer",
  },
  {
    id: 3,
    name: "Kemi Bankole",
    phone: "08160655311",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Female",
    department: "Clinical",
    role: "General Practitioner",
  },
  {
    id: 4,
    name: "Yemisi Ayuba",
    phone: "07060655345",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Male",
    department: "Radiology",
    role: "Sonographer",
  },
  {
    id: 5,
    name: "Chinwe Eze",
    phone: "07034567890",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Male",
    department: "Nursing",
    role: "General Practitioner",
  },
  {
    id: 6,
    name: "Adeola Abimbola",
    phone: "08023456789",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Female",
    department: "Records",
    role: "Front-Desk Officer",
  },
  {
    id: 7,
    name: "Abiola Adebayo A.",
    phone: "09045678901",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Female",
    department: "Radiology",
    role: "General Practitioner",
  },
  {
    id: 8,
    name: "Abiola Adebayo A.",
    phone: "09045678901",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Female",
    department: "Radiology",
    role: "General Practitioner",
  },
  {
    id: 9,
    name: "Abiola Adebayo A.",
    phone: "09045678901",
    loginDate: LOGIN_DATE,
    loginTime: LOGIN_TIME,
    gender: "Female",
    department: "Radiology",
    role: "General Practitioner",
  },
];

/** Total rows — enough for multi-page pagination (9 per page × 70 pages). */
export const ACTIVE_STAFFS_TOTAL = 630;

export function buildActiveStaffs(): ActiveStaff[] {
  const staffs: ActiveStaff[] = [...SEED];

  for (let id = SEED.length + 1; id <= ACTIVE_STAFFS_TOTAL; id++) {
    const firstName = FIRST_NAMES[id % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(id + 3) % LAST_NAMES.length];
    const phone = `0${String(90000000000 + id).slice(-10)}`;
    const department = DEPARTMENTS[id % DEPARTMENTS.length];
    const role = ROLES[id % ROLES.length];

    staffs.push({
      id,
      name: `${firstName} ${lastName}`,
      phone,
      loginDate: LOGIN_DATE,
      loginTime: LOGIN_TIME,
      gender: id % 2 === 0 ? "Female" : "Male",
      department,
      role,
    });
  }

  return staffs;
}
