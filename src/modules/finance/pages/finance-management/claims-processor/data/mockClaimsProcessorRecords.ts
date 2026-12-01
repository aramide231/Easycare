// ─── Types ────────────────────────────────────────────────────────────────────

export type ClaimsPatientType =
  | "PRIVATE"
  | "STAFF"
  | "HMO"
  | "COMPANY"
  | "NHIS";

export type TreatmentGuide =
  | "Private"
  | "Fee for Service"
  | "Capitated"
  | "NHIS"
  | "Staff";

export type Gender = "Male" | "Female";

export interface ClaimsProcessorRecord {
  id: number;
  patientName: string;
  /** e.g. "MSH/1088" */
  patientId: string;
  phoneNumber: string;
  /** ISO date string e.g. "2025-03-12" */
  date: string;
  /** e.g. "11:15 AM" */
  time: string;
  gender: Gender;
  age: number;
  patientType: ClaimsPatientType;
  treatmentGuide: TreatmentGuide;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const CLAIMS_PROCESSOR_PAGE_SIZE = 9;

// ─── Seed data ────────────────────────────────────────────────────────────────

export const mockClaimsProcessorRecords: ClaimsProcessorRecord[] = [
  {
    id: 1,
    patientName: "Alade Abiodun",
    patientId: "MSH/1088",
    phoneNumber: "09060025311",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Female",
    age: 25,
    patientType: "PRIVATE",
    treatmentGuide: "Private",
  },
  {
    id: 2,
    patientName: "Bola Oriyomi",
    patientId: "SUNU/1088",
    phoneNumber: "07707825322",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Male",
    age: 22,
    patientType: "STAFF",
    treatmentGuide: "Fee for Service",
  },
  {
    id: 3,
    patientName: "Kemi Bankole",
    patientId: "MSH/1088",
    phoneNumber: "08160655311",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Female",
    age: 20,
    patientType: "HMO",
    treatmentGuide: "Capitated",
  },
  {
    id: 4,
    patientName: "Yemisi Ayuba",
    patientId: "MSH/1088",
    phoneNumber: "07080655345",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Male",
    age: 32,
    patientType: "COMPANY",
    treatmentGuide: "Private",
  },
  {
    id: 5,
    patientName: "Chinwe Eze",
    patientId: "MSH/1088",
    phoneNumber: "07034567890",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Male",
    age: 32,
    patientType: "PRIVATE",
    treatmentGuide: "Fee for Service",
  },
  {
    id: 6,
    patientName: "Adeola Abimbola",
    patientId: "MSH/1088",
    phoneNumber: "08023456789",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Female",
    age: 30,
    patientType: "COMPANY",
    treatmentGuide: "Capitated",
  },
  {
    id: 7,
    patientName: "Abiola Adebayo A.",
    patientId: "MSH/1088",
    phoneNumber: "09045678901",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Female",
    age: 30,
    patientType: "HMO",
    treatmentGuide: "Private",
  },
  {
    id: 8,
    patientName: "Akande Yakubu",
    patientId: "MSH/1088",
    phoneNumber: "09045678901",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Male",
    age: 29,
    patientType: "PRIVATE",
    treatmentGuide: "Private",
  },
  {
    id: 9,
    patientName: "Emeka Okwuosa",
    patientId: "MSH/1088",
    phoneNumber: "09045678901",
    date: "2025-03-12",
    time: "11:15 AM",
    gender: "Female",
    age: 23,
    patientType: "HMO",
    treatmentGuide: "Fee for Service",
  },
  {
    id: 10,
    patientName: "Funke Adesanya",
    patientId: "MSH/1088",
    phoneNumber: "07045678901",
    date: "2025-03-13",
    time: "9:00 AM",
    gender: "Female",
    age: 27,
    patientType: "NHIS",
    treatmentGuide: "NHIS",
  },
  {
    id: 11,
    patientName: "Gbenga Olatunji",
    patientId: "MSH/1088",
    phoneNumber: "08056789012",
    date: "2025-03-13",
    time: "9:30 AM",
    gender: "Male",
    age: 45,
    patientType: "HMO",
    treatmentGuide: "Capitated",
  },
  {
    id: 12,
    patientName: "Halima Musa",
    patientId: "MSH/1088",
    phoneNumber: "09067890123",
    date: "2025-03-13",
    time: "10:00 AM",
    gender: "Female",
    age: 31,
    patientType: "NHIS",
    treatmentGuide: "NHIS",
  },
  {
    id: 13,
    patientName: "Ibrahim Suleiman",
    patientId: "MSH/1088",
    phoneNumber: "07078901234",
    date: "2025-03-13",
    time: "10:30 AM",
    gender: "Male",
    age: 38,
    patientType: "COMPANY",
    treatmentGuide: "Fee for Service",
  },
  {
    id: 14,
    patientName: "Joke Adeleke",
    patientId: "MSH/1088",
    phoneNumber: "08089012345",
    date: "2025-03-13",
    time: "11:00 AM",
    gender: "Female",
    age: 26,
    patientType: "STAFF",
    treatmentGuide: "Staff",
  },
  {
    id: 15,
    patientName: "Kayode Martins",
    patientId: "MSH/1088",
    phoneNumber: "09090123456",
    date: "2025-03-14",
    time: "8:00 AM",
    gender: "Male",
    age: 40,
    patientType: "PRIVATE",
    treatmentGuide: "Private",
  },
  {
    id: 16,
    patientName: "Lola Okonkwo",
    patientId: "MSH/1088",
    phoneNumber: "07001234567",
    date: "2025-03-14",
    time: "8:30 AM",
    gender: "Female",
    age: 33,
    patientType: "HMO",
    treatmentGuide: "Capitated",
  },
  {
    id: 17,
    patientName: "Michael Nwosu",
    patientId: "MSH/1088",
    phoneNumber: "08012345678",
    date: "2025-03-14",
    time: "9:00 AM",
    gender: "Male",
    age: 50,
    patientType: "COMPANY",
    treatmentGuide: "Fee for Service",
  },
  {
    id: 18,
    patientName: "Ngozi Obi",
    patientId: "MSH/1088",
    phoneNumber: "09023456789",
    date: "2025-03-14",
    time: "9:30 AM",
    gender: "Female",
    age: 28,
    patientType: "NHIS",
    treatmentGuide: "NHIS",
  },
  {
    id: 19,
    patientName: "Olu Adeyemi",
    patientId: "MSH/1088",
    phoneNumber: "07034567891",
    date: "2025-03-14",
    time: "10:00 AM",
    gender: "Male",
    age: 35,
    patientType: "STAFF",
    treatmentGuide: "Staff",
  },
  {
    id: 20,
    patientName: "Peace Eze",
    patientId: "MSH/1088",
    phoneNumber: "08045678902",
    date: "2025-03-14",
    time: "10:30 AM",
    gender: "Female",
    age: 24,
    patientType: "PRIVATE",
    treatmentGuide: "Private",
  },
  {
    id: 21,
    patientName: "Qudus Bello",
    patientId: "MSH/1088",
    phoneNumber: "09056789013",
    date: "2025-03-15",
    time: "8:00 AM",
    gender: "Male",
    age: 42,
    patientType: "HMO",
    treatmentGuide: "Fee for Service",
  },
  {
    id: 22,
    patientName: "Rita Okafor",
    patientId: "MSH/1088",
    phoneNumber: "07067890124",
    date: "2025-03-15",
    time: "8:30 AM",
    gender: "Female",
    age: 29,
    patientType: "COMPANY",
    treatmentGuide: "Capitated",
  },
  {
    id: 23,
    patientName: "Samuel Dada",
    patientId: "MSH/1088",
    phoneNumber: "08078901235",
    date: "2025-03-15",
    time: "9:00 AM",
    gender: "Male",
    age: 36,
    patientType: "PRIVATE",
    treatmentGuide: "Fee for Service",
  },
];
