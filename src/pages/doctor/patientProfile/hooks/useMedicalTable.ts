import { registerSessionCleanup } from "@/lib/sessionScope";
import {
  NursingPatientStatusContext,
  withNursingStatus,
} from "@/pages/nurse/patient-profile/lib/NursingContext";
import { useContext, useSyncExternalStore } from "react";
import { useAuth } from "@doctor-shared/context/useAuth";
import { DIAGNOSIS_SEED } from "../data/diagnosisSeed";
import { INVESTIGATION_SEED } from "../data/investigationSeed";
import { IMAGING_SEED, XRAY_SEED } from "../data/imagingSeed";
import { PHYSICAL_EXAMINATION_SEED } from "../data/physicalExaminationSeed";
import { PRESENTING_COMPLAINTS_SEED } from "../data/presentingComplaintsSeed";
import { PROCEDURE_SEED } from "../data/procedureSeed";
import {
  ACCOUNT_REVIEW_SEED,
  ADMISSION_BILL_SEED,
  CLAIMS_PROCESSOR_SEED,
  INVOICE_SEED,
  PAYMENT_HISTORY_SEED,
  RECEIPT_SEED,
  SERVICE_FEE_SEED,
} from "../data/financialSeed";
import { TREATMENT_SEED } from "../data/treatmentSeed";
import { VACCINE_ADMINISTRATION_SEED } from "../data/vaccineAdministrationSeed";
import { VITAL_SIGNS_SEED } from "../data/vitalSignsSeed";
import { getGenConsultRecordPatientType } from "./genConsultSession";

export const MEDICATION_REMARK_OPTIONS = [
  "1st Dose",
  "2nd Dose",
  "3rd Dose",
  "4th Dose",
  "5th Dose",
  "Completed",
  "Declined",
  "Dispensed",
  "Given",
  "Missed",
  "Not Available",
  "Served",
] as const;

function formatMedicalDateTime(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = date.toLocaleString("en-GB", { month: "short" });
  const year = date.getFullYear();
  const time = date.toLocaleString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${day}-${month}-${year} ${time}`;
}

const INITIAL_MEDICATION_ROWS: Record<string, unknown>[] = [
  {
    id: "med-seed-1",
    sn: 1,
    dateTime: "15-Feb-2026 10:25 AM",
    patientType: "In-Px",
    patientStatus: "In-Px",
    medication: "PCM Tablet 250mg",
    adminRoute: "Oral",
    dosage: "2",
    interval: "ONCE (Single dose)",
    period: "3/7",
    fullPrescription:
      "PCM Tablet 250mg × Oral × 2 × ONCE (Single dose) × 3/7",
    quantity: 2,
    amount: "₦ 20.00",
    lineTotal: 20,
    note: "Take with warm water after meals",
    clinicianName: "Titilayo Ogundipe",
    doctor: "John Doe",
    remark: "Served",
    served: true,
    dispensedBy: "Titilayo Ogundipe",
    remarkCreatedAtMs: Date.now() - 3600000,
  },
  {
    id: "med-seed-2",
    sn: 2,
    dateTime: "15-Feb-2026 10:25 AM",
    patientType: "In-Px",
    patientStatus: "In-Px",
    medication: "Dextrose Water 10%",
    adminRoute: "Oral",
    dosage: "2",
    interval: "ONCE (Single dose)",
    period: "4/7",
    fullPrescription:
      "Dextrose Water 10% × Oral × 2 × ONCE (Single dose) × 4/7",
    quantity: 2,
    amount: "₦ 20.00",
    lineTotal: 20,
    note: "",
    clinicianName: "Titilayo Ogundipe",
    doctor: "John Doe",
    remark: "Served",
    served: true,
    dispensedBy: "Titilayo Ogundipe",
    remarkCreatedAtMs: Date.now() - 3600000,
  },
  {
    id: "med-seed-3",
    sn: 3,
    dateTime: "15-Feb-2026 10:25 AM",
    patientType: "In-Px",
    patientStatus: "In-Px",
    medication: "Vit A Tablet 250mg",
    adminRoute: "Oral",
    dosage: "2",
    interval: "ONCE (Single dose)",
    period: "4/7",
    fullPrescription:
      "Vit A Tablet 250mg × Oral × 2 × ONCE (Single dose) × 4/7",
    quantity: 2,
    amount: "₦ 20.00",
    lineTotal: 20,
    note: "Administer with morning meal",
    clinicianName: "Titilayo Ogundipe",
    doctor: "John Doe",
    remark: "Given",
    served: true,
    dispensedBy: "Titilayo Ogundipe",
    remarkCreatedAtMs: Date.now() - 3600000,
  },
  {
    id: "med-seed-4",
    sn: 4,
    dateTime: "15-Feb-2026 10:25 AM",
    patientType: "In-Px",
    patientStatus: "In-Px",
    medication: "Loratadine Tablet 250mg",
    adminRoute: "Oral",
    dosage: "2",
    interval: "ONCE (Single dose)",
    period: "4/7",
    fullPrescription:
      "Loratadine Tablet 250mg × Oral × 2 × ONCE (Single dose) × 4/7",
    quantity: 2,
    amount: "₦ 20.00",
    lineTotal: 20,
    note: "",
    clinicianName: "Titilayo Ogundipe",
    doctor: "John Doe",
    remark: "Served",
    served: true,
    dispensedBy: "Titilayo Ogundipe",
    remarkCreatedAtMs: Date.now() - 3600000,
  },
  {
    id: "med-seed-5",
    sn: 5,
    dateTime: "15-Feb-2026 10:25 AM",
    patientType: "In-Px",
    patientStatus: "In-Px",
    medication: "Vit B Tablet 250mg",
    adminRoute: "Oral",
    dosage: "2",
    interval: "ONCE (Single dose)",
    period: "4/7",
    fullPrescription:
      "Vit B Tablet 250mg × Oral × 2 × ONCE (Single dose) × 4/7",
    quantity: 2,
    amount: "₦ 20.00",
    lineTotal: 20,
    note: "Take once daily in the morning",
    clinicianName: "Titilayo Ogundipe",
    doctor: "John Doe",
    remark: "Served",
    served: true,
    dispensedBy: "Titilayo Ogundipe",
    remarkCreatedAtMs: Date.now() - 3600000,
  },
];

function buildNursingDispensesFromMedication(
  medRows: Record<string, unknown>[],
): Record<string, unknown>[] {
  return medRows
    .filter(
      (row) => Boolean(row.served) || Boolean(String(row.remark ?? "").trim()),
    )
    .map((row, idx) => ({
      ...row,
      sn: idx + 1,
      ...(row.nursingRemarkAt
        ? {
            nursingSourceKey: `${row.id ?? row.createdAtMs ?? idx}:single`,
            dateTime: formatMedicalDateTime(
              new Date(Number(row.nursingRemarkAt)),
            ),
            createdAtMs: Number(row.nursingRemarkAt),
          }
        : {}),
      remark: String(row.remark || "Served"),
      dispensedBy: String(row.dispensedBy || "Titilayo Ogundipe"),
    }));
}

const PHARMACY_DISPENSE_SEED: Record<string, unknown>[] = [
  {
    id: "pharm-seed-1",
    sn: 1,
    dateTime: "15-Feb-2026 11:30 AM",
    patientType: "In-Patient",
    patientStatus: "In-Patient",
    medication: "Acetazolamide Tablet 250mg",
    quantity: 2,
    amount: "₦ 20.00",
    lineTotal: 20,
    dispensedBy: "Pharm. Emeka Obi",
  },
  {
    id: "pharm-seed-2",
    sn: 2,
    dateTime: "16-Feb-2026 03:15 PM",
    patientType: "Out-Patient",
    patientStatus: "Out-Patient",
    medication: "Ferrous Sulphate 200MG",
    quantity: 28,
    amount: "₦ 2,500.00",
    lineTotal: 2500,
    dispensedBy: "Pharm. Emeka Obi",
  },
  {
    id: "pharm-seed-3",
    sn: 3,
    dateTime: "10-Mar-2026 10:00 AM",
    patientType: "In-Patient",
    patientStatus: "In-Patient",
    medication: "Paracetamol 500MG",
    quantity: 18,
    amount: "₦ 1,200.00",
    lineTotal: 1200,
    dispensedBy: "Pharm. Amina Bello",
  },
];

const FEEDING_CHART_SEED: Record<string, unknown>[] = [
  {
    sn: 1,
    dateTime: "15-Feb-2026 09:30 AM",
    patientType: "In-Patient",
    patientStatus: "In-Patient",
    dob: "2026-02-12",
    birthWeight: "3.2",
    currentWeight: "3.4",
    dayOfLife: "3 days",
    typeOfFeeding:
      "Direct Breast Feeding {baby feeding straight from the breast}",
    feedingDeliveryMethod: "Oral / Suck {direct breastfeeding or bottle}",
    diapers: "Wet x2",
    feedVolumeDuration: "15 mins left breast, 15 mins right breast",
    remarks: "Good latch, satisfied after feed",
    enteredBy: "Titilayo Olayinka",
  },
];

const INITIAL_TABLES: Record<string, Record<string, unknown>[]> = {
  "VITAL SIGNS": [...VITAL_SIGNS_SEED],
  "PRESENTING COMPLAINTS": [...PRESENTING_COMPLAINTS_SEED],
  "PHYSICAL EXAMINATION": [...PHYSICAL_EXAMINATION_SEED],
  DIAGNOSIS: [...DIAGNOSIS_SEED],
  INVESTIGATION: [...INVESTIGATION_SEED],
  "MEDICAL IMAGING": [...IMAGING_SEED],
  "X-RAY (RADIOGRAPHY)": [...XRAY_SEED],
  TREATMENT: [...TREATMENT_SEED],
  PROCEDURE: [...PROCEDURE_SEED],
  MEDICATION: [...INITIAL_MEDICATION_ROWS],
  "VACCINE ADMINISTRATION": [...VACCINE_ADMINISTRATION_SEED],
  "REPORT WRITING": [],
  "ANC:REPORT WRITING": [],
  "CHILDBIRTH:REPORT WRITING": [],
  "SURGICAL:REPORT WRITING": [],
  "FEEDING CHART": [...FEEDING_CHART_SEED],
  "IN-TAKE CHART": [
    {
      sn: 1,
      dateTime: "15-Feb-2026 10:25 AM",
      patientType: "In-Patient",
      fluidType: "IV",
      iv: "500ml Normal Saline",
      oral: "200ml Water",
      rectal: "—",
      intakeTotal: "700",
    },
  ],
  "OUTPUT CHART": [
    {
      sn: 1,
      dateTime: "15-Feb-2026 10:25 AM",
      patientType: "In-Patient",
      gastricAspiration: "50ml",
      blood: "—",
      urine: "450ml",
      urineOutput: "—",
      vomit: "—",
      stool: "Formed x1",
      outputTotal: "500",
      fluidBalance: "+200",
    },
  ],
  "PRE-OPERATION NOTE": [
    {
      sn: 1,
      dateTime: "15-Feb-2026 10:25 AM",
      patientType: "In-Patient",
      preOpHB: "12.5 g/dL",
      genotype: "AA",
      hiv: "Negative (-)",
      hepatitis: "Negative (-)",
      bloodGroup: "O+",
      allergies: "NKDA",
      operationProposed: "Appendectomy",
      indication: "Acute Appendicitis",
      operationState: "Emergency",
      proposedDate: "15-Feb-2026",
      consentGiven: "YES",
      signature: "Signed",
    },
  ],
  "POST-OPERATION NOTE": [
    {
      sn: 1,
      dateTime: "15-Feb-2026 01:30 PM",
      patientType: "In-Patient",
      surgeon: "Dr. Adebayo",
      procedureFindings:
        "Open appendectomy completed, inflamed appendix excised without perforation.",
      swabCount: "YES",
      bloodLoss: "50 ml",
      bloodPressure: "118/76",
      pulse: "74",
      respiration: "18 / 98%",
      signature: "Signed",
    },
  ],
  "POST-OPERATION ORDERS": [
    {
      sn: 1,
      dateTime: "15-Feb-2026 02:00 PM",
      patientType: "In-Patient",
      ordersNote:
        "NPO for 6 hours post-op, IV fluids 1L D/S over 8h, monitor vitals q4h, elevate head of bed.",
      enteredBy: "Dr. Adebayo",
    },
  ],
  "NURSING DISPENSES": buildNursingDispensesFromMedication(INITIAL_MEDICATION_ROWS),
  "PHARMACY DISPENSE": [...PHARMACY_DISPENSE_SEED],
  "NEO NATAL:DIAGNOSIS": [],
  "NEO NATAL:INVESTIGATION": [],
  "NEO NATAL:PROCEDURE": [],
  "ACCOUNT REVIEW": [...ACCOUNT_REVIEW_SEED],
  ADMISSION_BILL: [...ADMISSION_BILL_SEED],
  "ADMISSION BILL": [...ADMISSION_BILL_SEED],
  "SERVICE FEE": [...SERVICE_FEE_SEED],
  "CLAIMS PROCESSOR": [...CLAIMS_PROCESSOR_SEED],
  INVOICE: [...INVOICE_SEED],
  RECEIPT: [...RECEIPT_SEED],
  "PAYMENT HISTORY": [...PAYMENT_HISTORY_SEED],
  "PREVIOUS DENTAL HISTORY": [],
  "PREVIOUS DENTAL MEDICATION": [],
};

function cloneInitialTables(): Record<string, Record<string, unknown>[]> {
  return structuredClone(INITIAL_TABLES);
}

let tables = cloneInitialTables();
let userSavedTableKeys = new Set<string>();
const listeners = new Set<() => void>();

const DIAGNOSIS_TABLE_KEY = "DIAGNOSIS";
const PRESENTING_COMPLAINTS_TABLE_KEY = "PRESENTING COMPLAINTS";
const PHYSICAL_EXAMINATION_TABLE_KEY = "PHYSICAL EXAMINATION";
const MEDICATION_TABLE_KEY = "MEDICATION";
const PENDING_BATCH_KEY = "__batch__";
const PENDING_INCOMPLETE_KEY = "__incomplete__";

let pendingSectionEntries: Record<string, Record<string, string>> = {};
const sectionClearListeners = new Map<string, Set<() => void>>();

const patientRecords = new Map<
  string,
  { tables: typeof tables; saved: Set<string> }
>();
let activePatientId: string | undefined;

registerSessionCleanup(() => {
  tables = cloneInitialTables();
  userSavedTableKeys = new Set();
  pendingSectionEntries = {};
  patientRecords.clear();
  activePatientId = undefined;
  sectionClearListeners.clear();
});

export function openPatientRecord(patientId: string) {
  if (activePatientId)
    patientRecords.set(activePatientId, { tables, saved: userSavedTableKeys });
  const record = patientRecords.get(patientId);
  tables = record?.tables ?? cloneInitialTables();
  userSavedTableKeys = record?.saved ?? new Set();
  pendingSectionEntries = {};
  activePatientId = patientId;
  emitChange();
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return tables;
}

export function setPendingSectionEntry(
  tableKey: string,
  data: Record<string, string> | null,
) {
  if (!data) {
    delete pendingSectionEntries[tableKey];
    return;
  }
  pendingSectionEntries[tableKey] = data;
}

export function subscribeSectionFormClear(
  tableKey: string,
  listener: () => void,
) {
  if (!sectionClearListeners.has(tableKey)) {
    sectionClearListeners.set(tableKey, new Set());
  }
  sectionClearListeners.get(tableKey)!.add(listener);
  return () => { sectionClearListeners.get(tableKey)?.delete(listener); };
}

function notifySectionClear(tableKey: string) {
  sectionClearListeners.get(tableKey)?.forEach((listener) => listener());
}

function clearPendingSection(tableKey: string) {
  delete pendingSectionEntries[tableKey];
  notifySectionClear(tableKey);
}

export function clearPendingSectionEntries(tableKeys: string[]) {
  tableKeys.forEach(clearPendingSection);
}

function hasPendingSectionEntry(sectionLabel: string): boolean {
  const data = pendingSectionEntries[sectionLabel];
  if (!data || data[PENDING_INCOMPLETE_KEY]) return false;

  if (data[PENDING_BATCH_KEY]) return true;

  switch (sectionLabel) {
    case DIAGNOSIS_TABLE_KEY:
    case "NEO NATAL:DIAGNOSIS":
      return Boolean(data.diagnosis?.trim());
    case PRESENTING_COMPLAINTS_TABLE_KEY:
      return Boolean(data.complaint?.trim());
    case PHYSICAL_EXAMINATION_TABLE_KEY:
      return Boolean(data.general?.trim());
    case MEDICATION_TABLE_KEY:
      if (data[PENDING_INCOMPLETE_KEY]) return false;
      return Boolean(data.__payload__);
    default:
      return Object.entries(data).some(([, value]) => value.trim() !== "");
  }
}

/** True when the user has saved at least one entry in any of the given sections. */
export function hasUserSavedInSections(sectionLabels: string[]): boolean {
  return sectionLabels.some((label) => userSavedTableKeys.has(label));
}

/** Clears saved markers for the current category so submit requires fresh entries. */
export function resetUserSavedSections(sectionLabels: string[]) {
  sectionLabels.forEach((label) => userSavedTableKeys.delete(label));
}

export function getUserSavedSectionLabels(sectionLabels: string[]): string[] {
  return sectionLabels.filter((label) => userSavedTableKeys.has(label));
}

export function getSectionEntryCount(sectionLabel: string): number {
  return tables[sectionLabel]?.length ?? 0;
}

export function getSectionTableRows(
  sectionLabel: string,
): Record<string, unknown>[] {
  return [...(tables[sectionLabel] ?? [])];
}

export type PendingPhysicalExamination = {
  general: string;
  cns: string;
  chest: string;
  cvs: string;
  abdomen: string;
  dre: string;
  ve: string;
  mss: string;
  ent: string;
  comments: string;
};

type PendingDiagnosis = {
  diagnosis: string;
  icdDiagnosis: "YES" | "NO";
};

export function setPendingDiagnosis(
  entry: PendingDiagnosis | null,
  key = DIAGNOSIS_TABLE_KEY,
) {
  setPendingSectionEntry(
    key,
    entry
      ? {
          diagnosis: entry.diagnosis,
          icdDiagnosis: entry.icdDiagnosis,
        }
      : null,
  );
}

export function setPendingPresentingComplaint(value: string | null) {
  setPendingSectionEntry(
    PRESENTING_COMPLAINTS_TABLE_KEY,
    value ? { complaint: value } : null,
  );
}

export function setPendingPhysicalExamination(
  entry: PendingPhysicalExamination | null,
) {
  setPendingSectionEntry(
    PHYSICAL_EXAMINATION_TABLE_KEY,
    entry ? { ...entry } : null,
  );
}

export function subscribeDiagnosisFormClear(
  listener: () => void,
  key = DIAGNOSIS_TABLE_KEY,
) {
  return subscribeSectionFormClear(key, listener);
}

export function subscribePresentingComplaintFormClear(listener: () => void) {
  return subscribeSectionFormClear(PRESENTING_COMPLAINTS_TABLE_KEY, listener);
}

export function subscribePhysicalExaminationFormClear(listener: () => void) {
  return subscribeSectionFormClear(PHYSICAL_EXAMINATION_TABLE_KEY, listener);
}

export function isSectionFilled(sectionLabel: string): boolean {
  if (userSavedTableKeys.has(sectionLabel)) return true;
  return hasPendingSectionEntry(sectionLabel);
}

export function getUnfilledSectionLabels(sectionLabels: string[]): string[] {
  return sectionLabels.filter((label) => !isSectionFilled(label));
}

export function hasAnySectionFilled(sectionLabels: string[]): boolean {
  return sectionLabels.some((label) => isSectionFilled(label));
}

/** Every subcategory in the active health/financial category must be filled. */
export function areAllSectionsFilled(sectionLabels: string[]): boolean {
  return (
    sectionLabels.length > 0 &&
    sectionLabels.every((label) => isSectionFilled(label))
  );
}

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

function appendTableRow(
  tableKey: string,
  data: Record<string, unknown>,
  enteredBy: string,
  doctor: string,
) {
  if ((tableKey === "PROCEDURE" || tableKey.endsWith(":PROCEDURE")) && data.__findingsUpdate) {
    const rowIndex = Number(data.rowIndex);
    const proc = tables[tableKey] ?? tables.PROCEDURE ?? [];
    if (rowIndex >= 0 && rowIndex < proc.length) {
      tables = {
        ...tables,
        [tableKey]: proc.map((row, idx) =>
          idx === rowIndex
            ? {
                ...row,
                findings: String(data.findings ?? ""),
                findingsBy: String(data.findingsBy || enteredBy),
                findingsCreatedAtMs:
                  row.findingsCreatedAtMs ||
                  Number(data.findingsCreatedAtMs) ||
                  Date.now(),
                hasResult: true,
              }
            : row,
        ),
      };
      userSavedTableKeys.add(tableKey);
      emitChange();
    }
    return;
  }

  const currentTable = tables[tableKey] ?? [];
  const now = new Date();
  const nowMs = now.getTime();
  const formattedNow = formatMedicalDateTime(now);

  // Item 22: If new Diagnosis are entered by the same Clinician under 24 hours, separate entries with "; "
  if (
    (tableKey === "DIAGNOSIS" || tableKey.endsWith(":DIAGNOSIS")) &&
    typeof data.diagnosis === "string" &&
    data.diagnosis.trim()
  ) {
    const incomingDiag = data.diagnosis.trim();
    const lastIndex = [...currentTable]
      .map((row, idx) => ({ row, idx }))
      .reverse()
      .find(({ row }) => {
        const sameClinician =
          (row.doctor && row.doctor === doctor) ||
          (row.enteredBy && row.enteredBy === enteredBy);
        const createdAtMs = Number(row.createdAtMs ?? 0);
        return (
          sameClinician &&
          createdAtMs > 0 &&
          nowMs - createdAtMs <= TWENTY_FOUR_HOURS_MS
        );
      })?.idx;

    if (lastIndex !== undefined) {
      const targetRow = currentTable[lastIndex];
      const existingDiag = String(targetRow.diagnosis ?? "").trim();
      const existingParts = existingDiag
        .split(";")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const incomingParts = incomingDiag
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean);
      const newUniqueParts = incomingParts.filter(
        (part) => !existingParts.includes(part.toLowerCase()),
      );
      const mergedDiagnosis =
        newUniqueParts.length > 0
          ? `${existingDiag}; ${newUniqueParts.join("; ")}`
          : existingDiag;

      const updatedTable = currentTable.map((row, idx) =>
        idx === lastIndex
          ? {
              ...row,
              diagnosis: mergedDiagnosis,
              dateTime: formattedNow,
              createdAtMs: nowMs,
            }
          : row,
      );

      tables = {
        ...tables,
        [tableKey]: updatedTable,
      };
      userSavedTableKeys.add(tableKey);
      emitChange();
      return;
    }
  }

  // Expand batched medications into individual rows so each has Amount, Remark, and Dispensed By
  if (tableKey === "MEDICATION" && Array.isArray(data.medications)) {
    const medItems = data.medications as Record<string, unknown>[];
    const expandedRows = medItems.map((med, idx) => {
      const lineTotal = Number(med.lineTotal ?? med.sellingPrice ?? 0);
      const fullPrescription = String(
        med.fullPrescription ||
          [
            med.medication
              ? `${med.medication}${med.strength ? ` ${med.strength}` : ""}`
              : "",
            med.adminRoute,
            med.dosage,
            med.interval,
            med.period,
          ]
            .filter(Boolean)
            .join(" × ")
      );
      const clinicianName = String(
        med.clinicianName || doctor || enteredBy || "Titilayo Ogundipe"
      );
      const note = String(med.note ?? "");

      return {
        id: `med-${nowMs}-${idx}`,
        sn: currentTable.length + idx + 1,
        dateTime: formattedNow,
        createdAtMs: nowMs,
        patientType: "In-Px",
        patientStatus: "In-Px",
        enteredBy,
        doctor,
        clinicianName,
        medication: String(med.medication ?? "—"),
        strength: String(med.strength ?? ""),
        drugForm: String(med.drugForm ?? ""),
        adminRoute: String(med.adminRoute ?? "Oral"),
        dosage: String(med.dosage ?? "—"),
        interval: String(med.interval ?? ""),
        period: String(med.period ?? ""),
        fullPrescription,
        quantity: Number(med.quantity ?? 1),
        lineTotal,
        amount: formatInvestigationAmount(String(lineTotal)),
        remark: String(med.remark ?? ""),
        served: Boolean(med.served),
        note: String(med.note ?? med.notes ?? note ?? ""),
        dispensedBy: String(med.dispensedBy ?? "—"),
      };
    });

    const nextMedTable = [...currentTable, ...expandedRows];
    tables = {
      ...tables,
      MEDICATION: nextMedTable,
      "NURSING DISPENSES": buildNursingDispensesFromMedication(nextMedTable),
    };
    userSavedTableKeys.add(tableKey);
    emitChange();
    return;
  }

  tables = {
    ...tables,
    [tableKey]: [
      ...currentTable,
      {
        sn: currentTable.length + 1,
        dateTime: formattedNow,
        createdAtMs: nowMs,
        patientType: getGenConsultRecordPatientType(),
        enteredBy,
        doctor,
        ...data,
      },
    ],
  };
  userSavedTableKeys.add(tableKey);
  emitChange();
}

export function isMedicationRemarkLocked(row: Record<string, unknown>): boolean {
  if (!row.remark || !row.remarkCreatedAtMs) return false;
  const elapsed = Date.now() - Number(row.remarkCreatedAtMs);
  return elapsed > 24 * 60 * 60 * 1000;
}

export function updateMedicationDispenseStatus(
  rowIdentifier: number | string,
  updates: { served?: boolean; remark?: string; remarkCreatedAtMs?: number },
  dispensedByName: string,
) {
  const currentMeds = tables.MEDICATION ?? [];
  const targetIndex =
    typeof rowIdentifier === "number"
      ? rowIdentifier
      : currentMeds.findIndex((r) => r.id === rowIdentifier);

  if (targetIndex < 0 || targetIndex >= currentMeds.length) return;

  const targetRow = currentMeds[targetIndex];
  if (isMedicationRemarkLocked(targetRow)) {
    // Locked after 24 hours of remark selection
    return;
  }

  const nowMs = Date.now();
  const nowFormatted = formatMedicalDateTime(new Date());
  const nextMeds = currentMeds.map((row, idx) => {
    if (idx !== targetIndex) return row;
    const prevServed = Boolean(row.served);
    const prevRemark = String(row.remark ?? "");
    const nextServed =
      updates.served !== undefined
        ? updates.served
        : Boolean(updates.remark?.trim()) || prevServed;
    const nextRemark =
      updates.remark !== undefined
        ? updates.remark
        : nextServed && !prevRemark
          ? "Served"
          : prevRemark;

    const isActioned = nextServed || Boolean(nextRemark.trim());

    return {
      ...row,
      served: nextServed,
      remark: nextRemark,
      dispensedBy: isActioned
        ? row.dispensedBy && row.dispensedBy !== "—"
          ? row.dispensedBy
          : dispensedByName
        : "—",
      dispensedAt: isActioned ? row.dispensedAt || nowFormatted : row.dispensedAt,
      remarkCreatedAtMs: row.remarkCreatedAtMs ?? (nextRemark ? nowMs : undefined),
    };
  });

  tables = {
    ...tables,
    MEDICATION: nextMeds,
    "NURSING DISPENSES": buildNursingDispensesFromMedication(nextMeds),
  };
  userSavedTableKeys.add("MEDICATION");
  userSavedTableKeys.add("NURSING DISPENSES");
  emitChange();
}

function formatInvestigationAmount(amount: string): string {
  if (amount.startsWith("N")) return amount;
  const numeric = Number(amount.replace(/[^\d.]/g, ""));
  return `N ${numeric.toLocaleString()}.00`;
}

function commitPendingSection(
  tableKey: string,
  enteredBy: string,
  doctor: string,
): boolean {
  const data = pendingSectionEntries[tableKey];
  if (!data || !hasPendingSectionEntry(tableKey)) return false;

  if (data[PENDING_BATCH_KEY]) {
    const rows = JSON.parse(data[PENDING_BATCH_KEY]) as Record<
      string,
      string
    >[];
    rows.forEach((row) => appendTableRow(tableKey, row, enteredBy, doctor));
    clearPendingSection(tableKey);
    return true;
  }

  const rowData = { ...data };

  if (rowData.__payload__) {
    const payload = JSON.parse(String(rowData.__payload__)) as Record<
      string,
      unknown
    >;
    appendTableRow(tableKey, payload, enteredBy, doctor);
    clearPendingSection(tableKey);
    return true;
  }

  if (
    (tableKey === "INVESTIGATION" ||
      tableKey === "MEDICAL IMAGING" ||
      tableKey === "X-RAY (RADIOGRAPHY)" ||
      tableKey === "INVOICE") &&
    rowData.amount
  ) {
    rowData.amount = formatInvestigationAmount(String(rowData.amount));
  }

  if (tableKey === "INVOICE" && rowData.description && !rowData.invoiceNo) {
    const count = (tables[tableKey] ?? []).length;
    rowData.invoiceNo = `INV-2023-${String(count + 150).padStart(4, "0")}`;
    rowData.status = rowData.status ?? "Unpaid";
  }

  appendTableRow(tableKey, rowData, enteredBy, doctor);
  clearPendingSection(tableKey);
  return true;
}

/** Copy a draft for nursing forms that remount when the treatment category changes. */
export function getPendingSectionEntry(key: string): Record<string, string> | null {
  return pendingSectionEntries[key] ? { ...pendingSectionEntries[key] } : null;
}

/** Read a draft without recording it or clearing the form. */
export function getPendingSectionRows(key: string): Record<string, unknown>[] {
  if (!hasPendingSectionEntry(key)) return [];
  const draft = pendingSectionEntries[key];
  if (draft[PENDING_BATCH_KEY]) return JSON.parse(draft[PENDING_BATCH_KEY]);
  if (draft.__payload__) return [JSON.parse(draft.__payload__)];
  return [{ ...draft }];
}

/** Commits all draft subcategory entries on category Submit / Preview. */
export function commitPendingCategoryEntries(
  enteredBy: string,
  doctor: string,
  sectionKeys = [...Object.keys(pendingSectionEntries)],
) {
  sectionKeys.forEach((tableKey) => {
    commitPendingSection(tableKey, enteredBy, doctor);
  });
}

export const useMedicalTable = (tableKey: string) => {
  const { user } = useAuth();
  const nursingStatus = useContext(NursingPatientStatusContext);
  const allTables = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const history = allTables[tableKey] ?? [];

  const save = (data: Record<string, unknown>) => {
    const enteredBy = user?.fullName ?? "Unknown User";
    const doctor = nursingStatus
      ? enteredBy
      : user?.fullName ? `Dr. ${user.fullName}` : "Unknown Doctor";
    appendTableRow(
      tableKey,
      withNursingStatus(data,nursingStatus),
      enteredBy,
      doctor,
    );
  };

  const remove = (index: number) => {
    const updated = (tables[tableKey] ?? [])
      .filter((_, i) => i !== index)
      .map((item, i) => ({
        ...item,
        sn: i + 1,
      }));

    tables = {
      ...tables,
      [tableKey]: updated,
    };
    emitChange();
  };

  return {
    history,
    save,
    remove,
  };
};

/** Store multiple rows to commit together on category Submit. */
export function buildBatchPendingEntry(
  rows: Record<string, unknown>[],
): Record<string, string> | null {
  if (rows.length === 0) return null;
  return { [PENDING_BATCH_KEY]: JSON.stringify(rows) };
}

/** Nursing-only action: update a prescription line and its linked dispense record. */
export function recordNursingMedicationRemark(
  rowIndex: number,
  lineIndex: number | null,
  remark: string,
  nurse: string,
  nurseId: string,
  now = Date.now(),
): boolean {
  if (
    !MEDICATION_REMARK_OPTIONS.includes(
      remark as (typeof MEDICATION_REMARK_OPTIONS)[number],
    )
  )
    return false;
  const current = tables.MEDICATION ?? [];
  const row = current[rowIndex];
  if (!row) return false;
  const batch = Array.isArray(row.medications)
    ? (row.medications as Record<string, unknown>[])
    : null;
  const med =
    batch && lineIndex !== null
      ? batch[lineIndex]
      : !batch && lineIndex === null
        ? row
        : null;
  if (!med) return false;
  const actionAt = Number(med.nursingRemarkAt);
  if (
    med.remark &&
    (!actionAt ||
      now - actionAt >= TWENTY_FOUR_HOURS_MS ||
      String(med.nursingRemarkBy) !== nurseId)
  )
    return false;
  const updated = {
    ...med,
    remark,
    served: !["Declined", "Missed", "Not Available"].includes(remark),
    dispensedBy: nurse,
    nursingRemarkAt: actionAt || now,
    nursingRemarkBy: nurseId,
  };
  const nextRow = batch
    ? {
        ...row,
        medications: batch.map((item, index) =>
          index === lineIndex ? updated : item,
        ),
      }
    : updated;
  const sourceKey = `${row.id ?? row.createdAtMs ?? rowIndex}:${lineIndex ?? "single"}`;
  const dispenses = tables["NURSING DISPENSES"] ?? [];
  const existing = dispenses.findIndex(
    (item) => item.nursingSourceKey === sourceKey,
  );
  const dispense = {
    ...row,
    ...updated,
    medications: undefined,
    nursingSourceKey: sourceKey,
    dateTime: formatMedicalDateTime(new Date(actionAt || now)),
    createdAtMs: actionAt || now,
  };
  tables = {
    ...tables,
    MEDICATION: current.map((item, index) =>
      index === rowIndex ? nextRow : item,
    ),
    "NURSING DISPENSES":
      existing < 0
        ? [...dispenses, { ...dispense, sn: dispenses.length + 1 }]
        : dispenses.map((item, index) =>
            index === existing ? { ...dispense, sn: item.sn } : item,
          ),
  };
  userSavedTableKeys.add("NURSING DISPENSES");
  userSavedTableKeys.add("MEDICATION");
  emitChange();
  return true;
}

/** Nursing procedure findings require explicit payment/HMO approval. */
export function isNursingProcedureApproved(
  row: Record<string, unknown>,
): boolean {
  return (
    row.approved === true ||
    [row.approvalStatus, row.paymentStatus].some((value) =>
      ["approved", "paid"].includes(String(value ?? "").toLowerCase()),
    )
  );
}
export function recordNursingProcedureFindings(
  tableKey: string,
  rowIndex: number,
  findings: string,
  nurse: string,
  nurseId: string,
  now = Date.now(),
): boolean {
  const current = tables[tableKey] ?? [];
  const row = current[rowIndex];
  if (!row || !isNursingProcedureApproved(row) || !findings.trim())
    return false;
  const firstSaved = Number(row.nursingFindingsAt);
  if (
    row.findings &&
    (!firstSaved ||
      now - firstSaved >= TWENTY_FOUR_HOURS_MS ||
      String(row.nursingFindingsBy) !== nurseId)
  )
    return false;
  tables = {
    ...tables,
    [tableKey]: current.map((item, index) =>
      index === rowIndex
        ? {
            ...item,
            findings: findings.trim(),
            findingsBy: nurse,
            nursingFindingsBy: nurseId,
            nursingFindingsAt: firstSaved || now,
            hasResult: true,
          }
        : item,
    ),
  };
  userSavedTableKeys.add(tableKey);
  emitChange();
  return true;
}

export function getIncompleteDraftSections(sectionKeys: string[]): string[] {
  return sectionKeys.filter((key) =>
    Boolean(pendingSectionEntries[key]?.[PENDING_INCOMPLETE_KEY]),
  );
}
