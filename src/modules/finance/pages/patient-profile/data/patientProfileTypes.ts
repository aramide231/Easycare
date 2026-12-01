// ─── Patient biodata ──────────────────────────────────────────────────────────

export interface PatientPersonalDetails {
  lastName: string;
  firstName: string;
  middleName: string;
  phoneNumber: string;
  email: string;
  gender: string;
  age: number;
  maritalStatus: string;
  address: string;
}

export interface PatientInsuranceDetails {
  insuranceType: string;
  insuranceGroupNo: string;
  employerName: string;
  eligibility: "ACTIVE" | "INACTIVE";
  insuranceProviderName: string;
  medicationGuide: string;
  policyNo: string;
  patientType: string;
}

export interface PatientProfileData {
  id: number;
  /** Display ID e.g. "P-2025001" */
  patientId: string;
  /** Full display name */
  displayName: string;
  personal: PatientPersonalDetails;
  insurance: PatientInsuranceDetails;
  /** Flag count shown next to the Flag Patient button */
  flagCount: number;
}

// ─── Financial category ───────────────────────────────────────────────────────

export type FinancialCategory =
  | "account-review"
  | "admission-bill"
  | "service-fee"
  | "claims-processor"
  | "receipt"
  | "payment-history"
  | "invoice";

// ─── Service line (accommodation form row) ────────────────────────────────────

export interface ServiceLine {
  id: number;
  service: string;
  price: number;
  duration: string;
  amount: number;
}

// ─── Mock patient — Abiola Adebayo (matches the design exactly) ───────────────

export const MOCK_PATIENT_PROFILE: PatientProfileData = {
  id: 1,
  patientId: "P-2025001",
  displayName: "Abiola Adebayo",
  personal: {
    lastName: "Abiola",
    firstName: "Adebayo",
    middleName: "Oluwapac",
    phoneNumber: "+234 901 234 5678",
    email: "johndoe@gmail.co",
    gender: "Male",
    age: 31,
    maritalStatus: "Married",
    address: "2, Omega Lane, Lekki, Lagos",
  },
  insurance: {
    insuranceType: "HMO",
    insuranceGroupNo: "LDW/200",
    employerName: "7up Bottling Company",
    eligibility: "ACTIVE",
    insuranceProviderName: "Leadway HMO",
    medicationGuide: "Fee for Service",
    policyNo: "012345/A",
    patientType: "Out-Patient",
  },
  flagCount: 0,
};

// ─── Seed service lines (accommodation form default rows) ─────────────────────

export const SEED_SERVICE_LINES: ServiceLine[] = [
  {
    id: 1,
    service: "Private Ward Bed 1",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "Children Ward",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "Executive Room 1",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

// ─── Converter: RecentPayment → PatientProfileData ────────────────────────────

/**
 * Maps the RecentPayment data passed via router state from FinancePatientCard
 * into the PatientProfileData shape consumed by PatientBiodataCard.
 *
 * Fields that exist on RecentPayment are mapped directly.
 * Fields not carried by RecentPayment fall back to sensible placeholder values.
 */
export function fromPayment(payment: {
  id: number;
  patientId: string;
  patientName: string;
  phoneNumber: string;
  gender: string;
  address: string;
  relationship: string;
  treatmentGuide: string;
  patientType: string;
}): PatientProfileData {
  // Split the display name into first / last — name may be "First Last" or
  // "Last, First"; we always store whatever comes in as displayName and do a
  // best-effort split for the biodata fields.
  const parts = payment.patientName.trim().split(/\s+/);
  const firstName = parts[0] ?? "";
  const lastName = parts.slice(1).join(" ") || firstName;

  return {
    id: payment.id,
    patientId: payment.patientId,
    displayName: payment.patientName,
    personal: {
      lastName,
      firstName,
      middleName: "—",
      phoneNumber: payment.phoneNumber,
      email: "—",
      gender: payment.gender,
      age: 0,
      maritalStatus: payment.relationship,
      address: payment.address,
    },
    insurance: {
      insuranceType: payment.patientType,
      insuranceGroupNo: "—",
      employerName: "—",
      eligibility: "ACTIVE",
      insuranceProviderName: "—",
      medicationGuide: payment.treatmentGuide,
      policyNo: "—",
      patientType: payment.patientType,
    },
    flagCount: 0,
  };
}
