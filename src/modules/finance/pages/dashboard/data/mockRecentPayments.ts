import {
  formatPatientId,
  formatLogDate,
  formatLogTime,
  dateAtDaysAgo,
} from "@/lib/dateTime";

// ─── Types ────────────────────────────────────────────────────────────────────

export type PaymentType = "COMPANY" | "STAFF" | "HMO" | "PRIVATE" | "NHIS";

export type PaymentMode = "Cash" | "POS" | "Online Transfer" | "Cheque";

export type RecentPayment = {
  id: number;
  patientName: string;
  patientId: string;
  phoneNumber: string;
  patientType: PaymentType;
  regDate: string;
  regTime: string;
  invoiceNumber: string;
  paymentDesc: string;
  rxGuide: string;
  amountPaid: number;
  paymentMode: PaymentMode;
  staff: string;
  // ── card detail extras ───────────────────────────────────────────────────
  gender: string;
  address: string;
  relationship: string;
  treatmentGuide: string;
  lastVisitDate: string;
  nextAppointment: string;
  bloodPressure: string;
  heartRate: string;
  weight: string;
  height: string;
};

// ─── Seed data ────────────────────────────────────────────────────────────────

type SeedRow = Omit<RecentPayment, "patientId" | "regDate" | "regTime">;

const SEED: SeedRow[] = [
  {
    id: 1,
    patientName: "Ayo Balogun",
    phoneNumber: "08098765432",
    patientType: "COMPANY",
    invoiceNumber: "2024-1290",
    paymentDesc: "REGISTRATION",
    rxGuide: "Fee for Service",
    amountPaid: 5432.0,
    paymentMode: "Cash",
    staff: "Sample Test",
    gender: "Male",
    address: "Lagos, Nigeria",
    relationship: "Married",
    treatmentGuide: "Fee for Ser...",
    lastVisitDate: "21/02/2022",
    nextAppointment: "01/03/2025",
    bloodPressure: "120/80 mmHg",
    heartRate: "75 bpm",
    weight: "85 kg",
    height: "5'9\"",
  },
  {
    id: 2,
    patientName: "Chinonso Okeke",
    phoneNumber: "08098765432",
    patientType: "STAFF",
    invoiceNumber: "2024-8765",
    paymentDesc: "REGISTRATION",
    rxGuide: "Fee for Service",
    amountPaid: 8765.0,
    paymentMode: "Online Transfer",
    staff: "Sample Test",
    gender: "Female",
    address: "Abuja, Nigeria",
    relationship: "Single",
    treatmentGuide: "Capitated",
    lastVisitDate: "10/01/2025",
    nextAppointment: "20/03/2025",
    bloodPressure: "118/76 mmHg",
    heartRate: "72 bpm",
    weight: "78 kg",
    height: "5'5\"",
  },
  {
    id: 3,
    patientName: "Zara Ibrahim",
    phoneNumber: "08098765432",
    patientType: "HMO",
    invoiceNumber: "2024-4321",
    paymentDesc: "REGISTRATION",
    rxGuide: "Fee for Service",
    amountPaid: 3210.0,
    paymentMode: "POS",
    staff: "Sample Test",
    gender: "Female",
    address: "Kano, Nigeria",
    relationship: "Married",
    treatmentGuide: "Fee for Service",
    lastVisitDate: "05/02/2025",
    nextAppointment: "25/03/2025",
    bloodPressure: "115/70 mmHg",
    heartRate: "80 bpm",
    weight: "68 kg",
    height: "5'3\"",
  },
  {
    id: 4,
    patientName: "Kemi Adesina",
    phoneNumber: "08098765432",
    patientType: "PRIVATE",
    invoiceNumber: "2024-2589",
    paymentDesc: "CONSULTATION",
    rxGuide: "Consultation Fee",
    amountPaid: 4500.0,
    paymentMode: "Cash",
    staff: "Sample Test",
    gender: "Female",
    address: "Ibadan, Nigeria",
    relationship: "Single",
    treatmentGuide: "Private",
    lastVisitDate: "12/03/2025",
    nextAppointment: "10/05/2025",
    bloodPressure: "122/82 mmHg",
    heartRate: "78 bpm",
    weight: "72 kg",
    height: "5'4\"",
  },
  {
    id: 5,
    patientName: "Oluwaseun Adebayo",
    phoneNumber: "08098765432",
    patientType: "PRIVATE",
    invoiceNumber: "2024-3690",
    paymentDesc: "MEMBERSHIP",
    rxGuide: "Annual Membership",
    amountPaid: 12000.0,
    paymentMode: "Online Transfer",
    staff: "Sample Test",
    gender: "Male",
    address: "Port Harcourt, Nigeria",
    relationship: "Married",
    treatmentGuide: "Annual Membership",
    lastVisitDate: "18/02/2025",
    nextAppointment: "15/04/2025",
    bloodPressure: "119/77 mmHg",
    heartRate: "74 bpm",
    weight: "70 kg",
    height: "5'7\"",
  },
  {
    id: 6,
    patientName: "Femi Ogunleye",
    phoneNumber: "08098765432",
    patientType: "COMPANY",
    invoiceNumber: "2024-4567",
    paymentDesc: "SERVICE",
    rxGuide: "Service Charge",
    amountPaid: 7890.0,
    paymentMode: "POS",
    staff: "Sample Test",
    gender: "Male",
    address: "Lagos, Nigeria",
    relationship: "Single",
    treatmentGuide: "Service Charge",
    lastVisitDate: "22/01/2025",
    nextAppointment: "12/04/2025",
    bloodPressure: "121/79 mmHg",
    heartRate: "76 bpm",
    weight: "82 kg",
    height: "5'10\"",
  },
  {
    id: 7,
    patientName: "Ngozi Nwosu",
    phoneNumber: "08098765432",
    patientType: "NHIS",
    invoiceNumber: "2024-5678",
    paymentDesc: "LABORATORY",
    rxGuide: "Fee for Service",
    amountPaid: 2300.0,
    paymentMode: "Cash",
    staff: "Sample Test",
    gender: "Female",
    address: "Enugu, Nigeria",
    relationship: "Married",
    treatmentGuide: "NHIS Capitated",
    lastVisitDate: "08/04/2025",
    nextAppointment: "30/04/2025",
    bloodPressure: "116/72 mmHg",
    heartRate: "71 bpm",
    weight: "65 kg",
    height: "5'2\"",
  },
  {
    id: 8,
    patientName: "Taiwo Okafor",
    phoneNumber: "08098765432",
    patientType: "STAFF",
    invoiceNumber: "2024-6789",
    paymentDesc: "PHARMACY",
    rxGuide: "Drug Dispensing",
    amountPaid: 3150.0,
    paymentMode: "Cash",
    staff: "Sample Test",
    gender: "Male",
    address: "Onitsha, Nigeria",
    relationship: "Single",
    treatmentGuide: "Staff Benefit",
    lastVisitDate: "02/04/2025",
    nextAppointment: "02/05/2025",
    bloodPressure: "124/80 mmHg",
    heartRate: "77 bpm",
    weight: "90 kg",
    height: "6'0\"",
  },
];

// ─── Builder ──────────────────────────────────────────────────────────────────

function makeExtraRow(base: SeedRow, index: number): SeedRow {
  return {
    ...base,
    id: index + 1,
    patientName: `${base.patientName} ${index}`,
    invoiceNumber: `2024-${1000 + index}`,
    amountPaid: base.amountPaid + index * 100,
  };
}

export const FINANCE_PAGE_SIZE = 7;
export const MOCK_FINANCE_LIST_TOTAL = 20;

export function buildMockRecentPayments(): RecentPayment[] {
  const records: RecentPayment[] = [];

  for (let i = 0; i < MOCK_FINANCE_LIST_TOTAL; i++) {
    const seed = SEED[i % SEED.length];
    const base: SeedRow = i < SEED.length ? seed : makeExtraRow(seed, i);
    const daysAgo = i % 10;
    const date = dateAtDaysAgo(daysAgo, 10 + (i % 8), 5 + (i % 55));
    records.push({
      ...base,
      id: i + 1,
      patientId: formatPatientId(1000 + i),
      regDate: formatLogDate(date),
      regTime: formatLogTime(date),
    });
  }

  return records;
}
