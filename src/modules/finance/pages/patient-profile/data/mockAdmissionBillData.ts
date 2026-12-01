// ─── Types ─────────────────────────────────────────────────────────────────

export interface AdmissionBillLine {
  id: number;
  service: string;
  /** Rate per unit e.g. 3000 */
  rate: number;
  /** Duration / quantity e.g. "2 days" or plain number */
  duration: string | number;
  amount: number;
}

export interface AdmissionBillSection {
  label: string;
  lines: AdmissionBillLine[];
}

export interface AdmissionBillSummary {
  totalAdmissionBill: number;
  deposit: number;
  /** Positive number — rendered as negative deduction */
  discount: number;
}

export interface AdmissionBillData {
  sections: AdmissionBillSection[];
  summary: AdmissionBillSummary;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function sectionTotal(lines: AdmissionBillLine[]): number {
  return lines.reduce((sum, l) => sum + l.amount, 0);
}

// ─── Seed data (matches the design image exactly) ─────────────────────────────

const ACCOMODATION_LINES: AdmissionBillLine[] = [
  { id: 1, service: "Private Ward Bed 1", rate: 3000, duration: 0,         amount: 10000 },
];

const CONSULTATION_LINES: AdmissionBillLine[] = [
  { id: 1, service: "General Consultation", rate: 3000,  duration: 1, amount: 3000  },
  { id: 2, service: "Dental Consultation",  rate: 10000, duration: 1, amount: 10000 },
];

const FEEDING_LINES: AdmissionBillLine[] = [
  { id: 1, service: "Feeding", rate: 2000, duration: 4, amount: 4000 },
];

const INVESTIGATIONS_LINES: AdmissionBillLine[] = [
  { id: 1, service: "Malaria Parasite", rate: 2000, duration: 5, amount: 10000 },
  { id: 2, service: "Genotype",         rate: 4000, duration: 1, amount: 4000  },
  { id: 3, service: "Pelvic Scan",      rate: 5000, duration: 2, amount: 10000 },
  { id: 4, service: "Chest X-ray",      rate: 5000, duration: 1, amount: 5000  },
];

const PROCEDURES_LINES: AdmissionBillLine[] = [
  { id: 1, service: "Laparotomy",      rate: 100000, duration: 1, amount: 100000 },
  { id: 2, service: "Tooth Removal",   rate: 40000,  duration: 2, amount: 80000  },
  { id: 3, service: "Prosthetic Limb", rate: 90000,  duration: 3, amount: 100000 },
  { id: 4, service: "Nebulization",    rate: 8000,   duration: 2, amount: 12000  },
];

const MEDICATION_LINES: AdmissionBillLine[] = [
  { id: 1, service: "Paracetamol 500Mg",    rate: 2000, duration: "10 Days", amount: 2000 },
  { id: 2, service: "Ciprofloxacin Group",  rate: 1000, duration: "1 Day",   amount: 1000 },
  { id: 3, service: "Cough Syrup 10mls",    rate: 2000, duration: "1 Day",   amount: 3000 },
];

const OTHER_SERVICES_LINES: AdmissionBillLine[] = [
  { id: 1, service: "Ambulance",             rate: 2000,  duration: 8,  amount: 10000 },
  { id: 2, service: "Administration Fee",    rate: 40000, duration: 1,  amount: 40000 },
  { id: 3, service: "Consumables/charges",   rate: 5000,  duration: 2,  amount: 10000 },
  { id: 4, service: "Delivery Fee",          rate: 8000,  duration: 15, amount: 85000 },
  { id: 5, service: "Incubator",             rate: 5000,  duration: 1,  amount: 15000 },
  { id: 6, service: "Nursing Care",          rate: 5000,  duration: 1,  amount: 15000 },
];

export const MOCK_ADMISSION_BILL: AdmissionBillData = {
  sections: [
    { label: "Accomodation",   lines: ACCOMODATION_LINES   },
    { label: "Consultation",   lines: CONSULTATION_LINES   },
    { label: "Feeding",        lines: FEEDING_LINES        },
    { label: "Investigations", lines: INVESTIGATIONS_LINES },
    { label: "Procedures",     lines: PROCEDURES_LINES     },
    { label: "Medication",     lines: MEDICATION_LINES     },
    { label: "Other Services", lines: OTHER_SERVICES_LINES },
  ],
  summary: {
    totalAdmissionBill:
      sectionTotal(ACCOMODATION_LINES)   +
      sectionTotal(CONSULTATION_LINES)   +
      sectionTotal(FEEDING_LINES)        +
      sectionTotal(INVESTIGATIONS_LINES) +
      sectionTotal(PROCEDURES_LINES)     +
      sectionTotal(MEDICATION_LINES)     +
      sectionTotal(OTHER_SERVICES_LINES),
    deposit:  0,
    discount: 2500,
  },
};
