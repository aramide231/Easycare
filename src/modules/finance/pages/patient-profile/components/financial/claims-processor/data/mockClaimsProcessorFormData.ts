// ─── Types ────────────────────────────────────────────────────────────────────

export type ClaimsRowAction = "Accept" | "Decline" | "Partial";

export type ClaimsRowStatus = "ACCEPT" | "DECLINED" | "PARTIAL";

export interface ClaimsConsultationRow {
  id: number;
  details: string;
  cost: string;
  pAuthCode: string;
  action: ClaimsRowAction;
  status: ClaimsRowStatus;
}

export interface ClaimsInvestigationRow {
  id: number;
  details: string;
  cost: string;
  pAuthCode: string;
  action: ClaimsRowAction;
  status: ClaimsRowStatus;
}

export type MedicationDosage = "OD" | "BD" | "TDS" | "QDS" | "";
export type MedicationDuration = "3 days" | "5 days" | "7 days" | "14 days" | "";

export interface ClaimsMedicationRow {
  id: number;
  details: string;
  strength: string;
  dosage: MedicationDosage;
  intervals: string;
  duration: MedicationDuration;
  qty: string;
  pricePerDay: string;
  pAuthCode: string;
  action: ClaimsRowAction;
  status: ClaimsRowStatus;
}

// ─── Seed data ────────────────────────────────────────────────────────────────

export const SEED_CONSULTATION_ROWS: ClaimsConsultationRow[] = [
  {
    id: 1,
    details: "General Consultation",
    cost: "N15,000",
    pAuthCode: "",
    action: "Decline",
    status: "DECLINED",
  },
  {
    id: 2,
    details: "Dental Consultation",
    cost: "N15,000",
    pAuthCode: "",
    action: "Partial",
    status: "PARTIAL",
  },
  {
    id: 3,
    details: "Phycal Consultation",
    cost: "N15,000",
    pAuthCode: "",
    action: "Accept",
    status: "ACCEPT",
  },
];

export const SEED_INVESTIGATION_ROWS: ClaimsInvestigationRow[] = [
  {
    id: 1,
    details: "Mobile Tesoria",
    cost: "N4,000",
    pAuthCode: "",
    action: "Decline",
    status: "ACCEPT",
  },
  {
    id: 2,
    details: "Gastrogen",
    cost: "N10,000",
    pAuthCode: "",
    action: "Partial",
    status: "DECLINED",
  },
];

export const SEED_MEDICATION_ROWS: ClaimsMedicationRow[] = [
  {
    id: 1,
    details: "Paracetamol Tab",
    strength: "500ml",
    dosage: "",
    intervals: "5",
    duration: "",
    qty: "20",
    pricePerDay: "5",
    pAuthCode: "",
    action: "Decline",
    status: "ACCEPT",
  },
  {
    id: 2,
    details: "Calamine Lotion",
    strength: "500ml",
    dosage: "",
    intervals: "5",
    duration: "",
    qty: "20",
    pricePerDay: "5",
    pAuthCode: "",
    action: "Accept",
    status: "ACCEPT",
  },
];

export const DOSAGE_OPTIONS: MedicationDosage[] = ["OD", "BD", "TDS", "QDS"];
export const DURATION_OPTIONS: MedicationDuration[] = [
  "3 days",
  "5 days",
  "7 days",
  "14 days",
];
export const ACTION_OPTIONS: ClaimsRowAction[] = ["Accept", "Decline", "Partial"];
