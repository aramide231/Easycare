import { formatPatientId, mockVisitAt } from "@/lib/dateTime";
import type { DashboardPatient } from "./types";

// ─── Seed rows that match the design screenshot exactly ──────────────────────

const SEED: Omit<DashboardPatient, "lastSeen" | "time" | "patientId" | "regNo">[] = [
  {
    id: 1,
    name: "Alade Abiodun",
    firstName: "Alade",
    lastName: "Abiodun",
    phoneNumber: "09060025311",
    gender: "Female",
    age: 31,
    patientType: "PRIVATE",
    visitType: "GEN. CONSULT",
    staffName: "Titilayo Olayir",
    bloodPressure: "120/80",
    flagged: false,
  },
  {
    id: 2,
    name: "Bola Oriyomi",
    firstName: "Bola",
    lastName: "Oriyomi",
    phoneNumber: "07077825322",
    gender: "Male",
    age: 31,
    patientType: "STAFF",
    visitType: "ANTE. NATAL",
    staffName: "Titilayo Olayir",
    bloodPressure: "118/76",
    flagged: false,
  },
  {
    id: 3,
    name: "Kemi Bankole",
    firstName: "Kemi",
    lastName: "Bankole",
    phoneNumber: "08160655311",
    gender: "Female",
    age: 31,
    patientType: "HMO",
    visitType: "POST NATAL",
    staffName: "Titilayo Olayir",
    bloodPressure: "115/75",
    flagged: false,
  },
  {
    id: 4,
    name: "Yemisi Ayuba",
    firstName: "Yemisi",
    lastName: "Ayuba",
    phoneNumber: "07060655345",
    gender: "Male",
    age: 31,
    patientType: "COMPANY",
    visitType: "PROCEDURE",
    staffName: "Titilayo Olayir",
    bloodPressure: "130/88",
    flagged: false,
  },
  {
    id: 5,
    name: "Chinwe Eze",
    firstName: "Chinwe",
    lastName: "Eze",
    phoneNumber: "07034567890",
    gender: "Male",
    age: 31,
    patientType: "PRIVATE",
    visitType: "POST NATAL",
    staffName: "Titilayo Olayir",
    bloodPressure: "122/80",
    flagged: false,
  },
  {
    id: 6,
    name: "Adeola Abimbola",
    firstName: "Adeola",
    lastName: "Abimbola",
    phoneNumber: "08023456789",
    gender: "Female",
    age: 31,
    patientType: "COMPANY",
    visitType: "PROCEDURE",
    staffName: "Titilayo Olayir",
    bloodPressure: "125/82",
    flagged: false,
  },
];

// ─── Filler names for bulk generation ────────────────────────────────────────

const FIRST_NAMES = [
  "Grace", "Michael", "Sarah", "David", "Amina", "Kelvin", "Blessing", "Samuel",
  "Funke", "Emeka", "Ifeoma", "Tunde", "Ngozi", "Chidi", "Fatima", "Olu",
];
const LAST_NAMES = [
  "Okonkwo", "Bello", "Ibrahim", "Musa", "Adeyemi", "Chukwu", "Okafor", "Yusuf",
  "Nwankwo", "Adesanya", "Ogunleye", "Bankole", "Eze", "Adebayo", "Ayuba", "Afolabi",
];
const VISIT_TYPES: DashboardPatient["visitType"][] = [
  "GEN. CONSULT", "ANTE. NATAL", "POST NATAL", "PROCEDURE",
];
const PATIENT_TYPES: DashboardPatient["patientType"][] = [
  "COMPANY", "HMO", "PRIVATE", "STAFF",
];
const STAFF = ["Titilayo Olayir", "Bayo Hammed", "Dr. Jane Doe"];

/** Total rows — enough for multi-page pagination (8 per page → ≈ 20 pages). */
export const ADMIN_DASHBOARD_TOTAL = 160;

function hydrate(
  p: Omit<DashboardPatient, "lastSeen" | "time" | "patientId" | "regNo">,
): DashboardPatient {
  const visit = mockVisitAt(p.id % 14, p.id);
  const pid = formatPatientId(p.id);
  return {
    ...p,
    patientId: pid,
    regNo: `MSH/1088 | ${p.phoneNumber}`,
    lastSeen: visit.lastSeen,
    time: visit.time,
  };
}

export function buildAdminDashboardPatients(): DashboardPatient[] {
  const patients: DashboardPatient[] = SEED.map(hydrate);

  for (let id = SEED.length + 1; id <= ADMIN_DASHBOARD_TOTAL; id++) {
    const firstName = FIRST_NAMES[id % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(id + 2) % LAST_NAMES.length];
    const visitType = VISIT_TYPES[id % VISIT_TYPES.length];
    const patientType = PATIENT_TYPES[id % PATIENT_TYPES.length];
    const phone = `090${String(10000000 + id).slice(-8)}`;
    const visit = mockVisitAt(id % 14, id);
    const pid = formatPatientId(id);

    patients.push({
      id,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      patientId: pid,
      regNo: `MSH/1088 | ${phone}`,
      phoneNumber: phone,
      lastSeen: visit.lastSeen,
      time: visit.time,
      gender: id % 2 === 0 ? "Female" : "Male",
      age: 22 + (id % 40),
      patientType,
      visitType,
      staffName: STAFF[id % STAFF.length],
      bloodPressure: `${110 + (id % 30)}/${70 + (id % 20)}`,
      flagged: false,
    });
  }

  return patients;
}
