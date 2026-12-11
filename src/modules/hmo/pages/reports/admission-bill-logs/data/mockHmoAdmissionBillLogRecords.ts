import { formatPatientId, mockVisitAtCurrentMonth } from "@/lib/dateTime";
import { MOCK_HMO_LIST_TOTAL } from "@hmo/pages/shared/lib/pagination";

export type HmoAdmissionBillLogRecord = {
  id: number;
  name: string;
  patientId: string;
  phoneNumber: string;
  gender: "Male" | "Female";
  patientType: "HMO" | "COMPANY" | "PRIVATE";
  age: number;
  admissionDate: string;
  time: string;
  noOfDays: string;
  ward: string;
  admittedBy: string;
  dischargedBy: string;
  totalBill: number;
  amountPaid: number;
  outstanding: number;
};

const NAMES = [
  ["Adeola", "Abimbola"],
  ["Chinonso", "Eze"],
  ["Damilola", "Ogunleye"],
  ["Emeka", "Okafor"],
  ["Grace", "Okonkwo"],
  ["Kehinde", "Afolabi"],
];

const PATIENT_TYPES: HmoAdmissionBillLogRecord["patientType"][] = [
  "HMO",
  "COMPANY",
  "PRIVATE",
];

const CLINICIANS = ["Dr. Easy Test", "Dr. Jane Doe", "Adams Seyi", "Easy Care"];
const WARDS = ["General Male Ward 1", "Female Ward", "ICU", "Children Ward"];

export function parseHmoAdmissionBillLogDate(dateStr: string): Date {
  return new Date(dateStr.replace(/-/g, " "));
}

export function formatBillAmount(amount: number): string {
  return amount.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function buildMockHmoAdmissionBillLogRecords(): HmoAdmissionBillLogRecord[] {
  const records: HmoAdmissionBillLogRecord[] = [];

  for (let id = 1; id <= MOCK_HMO_LIST_TOTAL; id += 1) {
    const [firstName, lastName] = NAMES[id % NAMES.length];
    const { date, time } = mockVisitAtCurrentMonth(id);
    const totalBill = 50000 + id * 2000;
    const amountPaid = totalBill - (id % 5 === 0 ? 0 : id * 500);

    records.push({
      id,
      name: `${firstName} ${lastName}`,
      patientId: formatPatientId(id),
      phoneNumber: `090${String(10000000 + id).slice(-8)}`,
      gender: id % 2 === 0 ? "Male" : "Female",
      patientType: PATIENT_TYPES[id % PATIENT_TYPES.length],
      age: 20 + (id % 40),
      admissionDate: date,
      time,
      noOfDays: `${2 + (id % 10)} days`,
      ward: WARDS[id % WARDS.length],
      admittedBy: CLINICIANS[id % CLINICIANS.length],
      dischargedBy: CLINICIANS[(id + 2) % CLINICIANS.length],
      totalBill,
      amountPaid: Math.min(amountPaid, totalBill),
      outstanding: Math.max(0, totalBill - Math.min(amountPaid, totalBill)),
    });
  }

  return records;
}
