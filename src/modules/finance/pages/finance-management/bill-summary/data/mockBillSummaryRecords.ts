// ─── Types ────────────────────────────────────────────────────────────────────

export type TreatmentGuide =
  | "Private"
  | "Fee for Service"
  | "Capitated"
  | "Staff"
  | "NHIS"
  | "Walk-In";

export type PatientCategory =
  | "Private"
  | "Company"
  | "Staff"
  | "NHIS"
  | "HMO"
  | "Walk-In";

export interface BillSummaryRecord {
  id: number;
  hmo: string;
  providerCode: string;
  treatmentGuide: TreatmentGuide;
  frequency: number;
  accumulatedTotalBill: number;
  amountPaid: number;
  outstandingBalance: number;
  /** null means no claims processor record yet */
  claimsProcessorId: string | null;
  /** Used by the dropdown category filter */
  category: PatientCategory;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const BILL_SUMMARY_PAGE_SIZE = 10;

export const CATEGORY_OPTIONS: {
  value: PatientCategory | "";
  label: string;
}[] = [
  { value: "", label: "— Select An Option —" },
  { value: "Private", label: "Private" },
  { value: "Company", label: "Company" },
  { value: "Staff", label: "Staff" },
  { value: "NHIS", label: "NHIS" },
  { value: "HMO", label: "regHMO list" },
  { value: "Walk-In", label: "Walk-In" },
];

// ─── Seed data ────────────────────────────────────────────────────────────────

export const mockBillSummaryRecords: BillSummaryRecord[] = [
  {
    id: 1,
    hmo: "A&M HEALTHCARE TRUST LIMITED",
    providerCode: "AMHT",
    treatmentGuide: "Private",
    frequency: 10,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-001",
    category: "Private",
  },
  {
    id: 2,
    hmo: "AIICO MULTISHIELD NIGERIA LIMITED",
    providerCode: "AIICO",
    treatmentGuide: "Fee for Service",
    frequency: 2,
    accumulatedTotalBill: 200000,
    amountPaid: 180000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-002",
    category: "HMO",
  },
  {
    id: 3,
    hmo: "ALLEANZA HEALTH MANAGEMENT LIMITED",
    providerCode: "ALLZA",
    treatmentGuide: "Fee for Service",
    frequency: 2,
    accumulatedTotalBill: 200000,
    amountPaid: 180000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-003",
    category: "HMO",
  },
  {
    id: 4,
    hmo: "ALLY HEALTHCARE LIMITED",
    providerCode: "ALLY",
    treatmentGuide: "Private",
    frequency: 10,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-004",
    category: "Private",
  },
  {
    id: 5,
    hmo: "AMAN HEALTH MAINTENANCE ORGANIZATIONS",
    providerCode: "AMAN",
    treatmentGuide: "Fee for Service",
    frequency: 2,
    accumulatedTotalBill: 200000,
    amountPaid: 180000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-005",
    category: "HMO",
  },
  {
    id: 6,
    hmo: "ANCHOR HMO INTERNATIONAL COMPANY LIMITED",
    providerCode: "ANCHOR",
    treatmentGuide: "Capitated",
    frequency: 5,
    accumulatedTotalBill: 15000,
    amountPaid: 7000,
    outstandingBalance: 8000,
    claimsProcessorId: "CP-006",
    category: "HMO",
  },
  {
    id: 7,
    hmo: "ALL PROGRESSIVE PARTY",
    providerCode: "APC",
    treatmentGuide: "Capitated",
    frequency: 5,
    accumulatedTotalBill: 15000,
    amountPaid: 7000,
    outstandingBalance: 8000,
    claimsProcessorId: null,
    category: "Company",
  },
  {
    id: 8,
    hmo: "ASHMED INTEGRATED HEALTH SERVICES LTD.",
    providerCode: "ASHMED",
    treatmentGuide: "Staff",
    frequency: 6,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-008",
    category: "Staff",
  },
  {
    id: 9,
    hmo: "AVON HEALTHCARE LIMITED",
    providerCode: "AVON",
    treatmentGuide: "Staff",
    frequency: 6,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-009",
    category: "HMO",
  },
  {
    id: 10,
    hmo: "AXA MANSARD HEALTH LIMITED",
    providerCode: "AXA",
    treatmentGuide: "Fee for Service",
    frequency: 58,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-010",
    category: "HMO",
  },
  {
    id: 11,
    hmo: "BASTION HEALTH LIMITED",
    providerCode: "BAST",
    treatmentGuide: "Fee for Service",
    frequency: 58,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-011",
    category: "HMO",
  },
  {
    id: 12,
    hmo: "BONITAS HEALTH MAINTENANCE LIMITED",
    providerCode: "BONI",
    treatmentGuide: "Capitated",
    frequency: 100,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-012",
    category: "HMO",
  },
  {
    id: 13,
    hmo: "CENTURY MEDICAID SERVICES LIMITED",
    providerCode: "CENMED",
    treatmentGuide: "Capitated",
    frequency: 100,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-013",
    category: "HMO",
  },
  {
    id: 14,
    hmo: "CLEARLINE INTERNATIONAL LIMITED",
    providerCode: "CL",
    treatmentGuide: "Fee for Service",
    frequency: 58,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-014",
    category: "HMO",
  },
  {
    id: 15,
    hmo: "DEFENCE HEALTH MAINTENANCE LIMITED",
    providerCode: "DEF",
    treatmentGuide: "Private",
    frequency: 20,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-015",
    category: "Private",
  },
  {
    id: 16,
    hmo: "DELOG MEDICAL SERVICES LIMITED",
    providerCode: "DELOG",
    treatmentGuide: "Private",
    frequency: 20,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-016",
    category: "Private",
  },
  {
    id: 17,
    hmo: "DOHEEC INTERNATIONAL HEALTHCARE LIMITED HMO",
    providerCode: "DOHEEC",
    treatmentGuide: "Staff",
    frequency: 63,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-017",
    category: "Staff",
  },
  {
    id: 18,
    hmo: "DOT HMO LIMITED",
    providerCode: "DOT",
    treatmentGuide: "Staff",
    frequency: 63,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-018",
    category: "HMO",
  },
  {
    id: 19,
    hmo: "FOUNTAIN HEALTHCARE LIMITED",
    providerCode: "FTNHLTH",
    treatmentGuide: "Staff",
    frequency: 63,
    accumulatedTotalBill: 100000,
    amountPaid: 80000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-019",
    category: "HMO",
  },
  {
    id: 20,
    hmo: "GNI HEALTHCARE LTD",
    providerCode: "GNI",
    treatmentGuide: "Fee for Service",
    frequency: 2,
    accumulatedTotalBill: 200000,
    amountPaid: 180000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-020",
    category: "HMO",
  },
  {
    id: 21,
    hmo: "GREENBAY HEALTHCARE LIMITED",
    providerCode: "GBH",
    treatmentGuide: "NHIS",
    frequency: 15,
    accumulatedTotalBill: 150000,
    amountPaid: 120000,
    outstandingBalance: 30000,
    claimsProcessorId: "CP-021",
    category: "NHIS",
  },
  {
    id: 22,
    hmo: "HEALTH ASSURANCE GLOBAL LIMITED",
    providerCode: "HAGL",
    treatmentGuide: "NHIS",
    frequency: 8,
    accumulatedTotalBill: 80000,
    amountPaid: 60000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-022",
    category: "NHIS",
  },
  {
    id: 23,
    hmo: "HYGEIA HMO LIMITED",
    providerCode: "HYG",
    treatmentGuide: "Capitated",
    frequency: 45,
    accumulatedTotalBill: 450000,
    amountPaid: 400000,
    outstandingBalance: 50000,
    claimsProcessorId: "CP-023",
    category: "HMO",
  },
  {
    id: 24,
    hmo: "INTEGRATED HEALTH PLAN LIMITED",
    providerCode: "IHP",
    treatmentGuide: "Fee for Service",
    frequency: 12,
    accumulatedTotalBill: 120000,
    amountPaid: 100000,
    outstandingBalance: 20000,
    claimsProcessorId: "CP-024",
    category: "HMO",
  },
  {
    id: 25,
    hmo: "JEWEL HEALTH SERVICES LIMITED",
    providerCode: "JHS",
    treatmentGuide: "Walk-In",
    frequency: 3,
    accumulatedTotalBill: 30000,
    amountPaid: 30000,
    outstandingBalance: 0,
    claimsProcessorId: null,
    category: "Walk-In",
  },
];
