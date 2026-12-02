import { useRef } from "react";
import ServiceFeeSection from "./ServiceFeeSection";
import type { ServiceLine } from "../../data/patientProfileTypes";

// ─── Seed lines per section (from the design image) ──────────────────────────

const ACCOMODATION_SEEDS: ServiceLine[] = [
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

const CONSULTATION_SEEDS: ServiceLine[] = [
  {
    id: 1,
    service: "New Patient",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "Old Patient",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "Specialist Fee",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

const SURGERY_SEEDS: ServiceLine[] = [
  {
    id: 1,
    service: "Minor Surgery",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "Obstetrics/Gynecology",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "General Surgery",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

const BASIC_ITEM_SEEDS: ServiceLine[] = [
  {
    id: 1,
    service: "Consumables",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "IV Canula",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "Giving Sets",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

const WARD_BED_FEES_SEEDS: ServiceLine[] = [
  { id: 1, service: "New Born", price: 3000, duration: "2 days", amount: 7500 },
  {
    id: 2,
    service: "New Born (C.S.)",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  { id: 3, service: "Infant", price: 3000, duration: "2 days", amount: 7500 },
];

const MEDICATION_SEEDS: ServiceLine[] = [
  {
    id: 1,
    service: "Paracetamol",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "Amoxicillin",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "IV Drip/Fluid",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

const PROCEDURE_THERAPY_SEEDS: ServiceLine[] = [
  { id: 1, service: "Dressing", price: 3000, duration: "2 days", amount: 7500 },
  {
    id: 2,
    service: "Eye Procedures",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "Suturing/Repair",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

const DIAGNOSTIC_SEEDS: ServiceLine[] = [
  {
    id: 1,
    service: "Blood Glucose",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "Urinalysis",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "Pelvic Ultrasound",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

const OPERATION_THEATRE_SEEDS: ServiceLine[] = [
  {
    id: 1,
    service: "Theatre Usage",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "Anaesthetic Charges",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "Recovery Room Charge",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

const OTHER_SERVICES_SEEDS: ServiceLine[] = [
  {
    id: 1,
    service: "Ambulance",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 2,
    service: "Medical Report",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
  {
    id: 3,
    service: "Administrative Fee",
    price: 3000,
    duration: "2 days",
    amount: 7500,
  },
];

// ─── Section config ───────────────────────────────────────────────────────────

const SECTIONS: { label: string; seeds: ServiceLine[] }[] = [
  { label: "Accomodation", seeds: ACCOMODATION_SEEDS },
  { label: "Consultation", seeds: CONSULTATION_SEEDS },
  { label: "Surgery", seeds: SURGERY_SEEDS },
  { label: "Basic Item", seeds: BASIC_ITEM_SEEDS },
  { label: "Ward/Bed Fees", seeds: WARD_BED_FEES_SEEDS },
  { label: "Medication", seeds: MEDICATION_SEEDS },
  { label: "Procedure/Therapy", seeds: PROCEDURE_THERAPY_SEEDS },
  { label: "Diagnostic", seeds: DIAGNOSTIC_SEEDS },
  { label: "Operation Theatre", seeds: OPERATION_THEATRE_SEEDS },
  { label: "Other Services", seeds: OTHER_SERVICES_SEEDS },
];

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Step 2 — Fill Category Form (Service Fee category)
 *
 * Renders all 10 accordion sections from the design in order:
 *   1. Accomodation
 *   2. Consultation
 *   3. Surgery
 *   4. Basic Item
 *   5. Ward/Bed Fees
 *   6. Medication
 *   7. Procedure/Therapy
 *   8. Diagnostic
 *   9. Operation Theatre
 *
 * Each section is an independent ServiceFeeSection (own state, own table).
 */
export type SectionData = { label: string; lines: ServiceLine[] };

type Props = {
  /** Called whenever any section's lines change — provides full snapshot */
  onSectionsChange?: (sections: SectionData[]) => void;
};

const ServiceFeeForm = ({ onSectionsChange }: Props) => {
  // Track current lines per section by index — initialise from seed data
  const sectionLinesRef = useRef<ServiceLine[][]>(
    SECTIONS.map(({ seeds }) => [...seeds]),
  );

  const handleSectionChange = (index: number, lines: ServiceLine[]) => {
    sectionLinesRef.current[index] = lines;
    onSectionsChange?.(
      SECTIONS.map(({ label }, i) => ({
        label,
        lines: sectionLinesRef.current[i],
      })),
    );
  };

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-gray-500">Step 2</p>
      <h3 className="mb-4 text-sm font-semibold text-gray-900">
        Fill Category Form
      </h3>
      <div className="border border-[#D4D4D4] rounded-lg py-4">
        {SECTIONS.map(({ label, seeds }, index) => (
          <ServiceFeeSection
            key={label}
            label={label}
            seedLines={seeds}
            onChange={(lines) => handleSectionChange(index, lines)}
          />
        ))}
      </div>
    </div>
  );
};

export default ServiceFeeForm;
