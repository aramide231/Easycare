// ─── Types ────────────────────────────────────────────────────────────────────

export type Department = {
  id: string;
  label: string;
  disabled?: boolean;
};

export type DepartmentRolesMap = Record<string, string[]>;

// ─── Department list ──────────────────────────────────────────────────────────
// Order matches the design image exactly.

export const DEPARTMENTS: Department[] = [
  { id: "front-desk",     label: "Front Desk" },
  { id: "clinical",       label: "Clinical" },
  { id: "nursing",        label: "Nursing" },
  { id: "diagnostics",    label: "Diagnostics" },
  { id: "radiology",      label: "Radiology" },
  { id: "hmo",            label: "HMO" },
  { id: "pharmacy",       label: "Pharmacy" },
  { id: "finance",        label: "Finance" },
  { id: "administrative", label: "Administrative" },
  { id: "it",             label: "Information Tech.", disabled: true },
];

// ─── Roles per department ─────────────────────────────────────────────────────
// Finance roles shown in design image: Accountant, Auditor, Cashier.

export const DEPARTMENT_ROLES: DepartmentRolesMap = {
  "front-desk":     ["Receptionist", "Registration Officer", "Patient Coordinator"],
  "clinical":       ["Doctor", "Physician", "Medical Officer"],
  "nursing":        ["Nurse", "Senior Nurse", "Head Nurse"],
  "diagnostics":    ["Lab Technician", "Lab Scientist", "Phlebotomist"],
  "radiology":      ["Radiologist", "Radiographer", "Sonographer"],
  "hmo":            ["HMO Officer", "Insurance Coordinator", "Claims Officer"],
  "pharmacy":       ["Pharmacist", "Pharmacy Technician", "Pharmacy Assistant"],
  "finance":        ["Accountant", "Auditor", "Cashier"],
  "administrative": ["Administrator", "Administrative Officer", "Data Entry Officer"],
};
