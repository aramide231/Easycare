import { formatPatientId, mockVisitAtCurrentMonth } from "@/lib/dateTime";
import { MOCK_HMO_LIST_TOTAL } from "@hmo/pages/shared/lib/pagination";

export type HmoAdmissionLogRecord = {
  id: number;
  name: string;
  patientId: string;
  phoneNumber: string;
  gender: "Male" | "Female";
  age: number;
  patientType: "HMO" | "COMPANY" | "PRIVATE";
  dateOfAdmission: string;
  timeOfAdmission: string;
  ward: string;
  admittedBy: string;
};

const NAMES = [
  ["Adeola", "Abimbola"],
  ["Chinonso", "Eze"],
  ["Damilola", "Ogunleye"],
  ["Emeka", "Okafor"],
  ["Grace", "Okonkwo"],
  ["Kehinde", "Afolabi"],
];
const PATIENT_TYPES: HmoAdmissionLogRecord["patientType"][] = [
  "HMO",
  "COMPANY",
  "PRIVATE",
];
const WARDS = [
  "General Male Ward 1",
  "Female Ward",
  "ICU",
  "Children Ward",
  "Not Yet Assigned",
];
const CLINICIANS = ["Dr. Easy Test", "Dr. Jane Doe", "Titilayo Olayinka"];

export function parseHmoAdmissionLogDate(dateStr: string): Date {
  return new Date(dateStr.replace(/-/g, " "));
}

export function buildMockHmoAdmissionLogRecords(): HmoAdmissionLogRecord[] {
  const records: HmoAdmissionLogRecord[] = [];

  for (let id = 1; id <= MOCK_HMO_LIST_TOTAL; id += 1) {
    const [firstName, lastName] = NAMES[id % NAMES.length];
    const { date, time } = mockVisitAtCurrentMonth(id);

    records.push({
      id,
      name: `${firstName} ${lastName}`,
      patientId: formatPatientId(id),
      phoneNumber: `090${String(10000000 + id).slice(-8)}`,
      gender: id % 2 === 0 ? "Male" : "Female",
      age: 22 + (id % 40),
      patientType: PATIENT_TYPES[id % PATIENT_TYPES.length],
      dateOfAdmission: date,
      timeOfAdmission: time,
      ward: WARDS[id % WARDS.length],
      admittedBy: CLINICIANS[id % CLINICIANS.length],
    });
  }

  return records;
}
