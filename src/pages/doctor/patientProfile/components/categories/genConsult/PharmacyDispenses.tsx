import { useMedicalTable } from "../../../hooks/useMedicalTable";
import CategoryMedicalTable from "../../category/CategoryMedicalTable";

const pharmacyDispenseColumns = [
  { key: "sn", label: "SN" },
  { key: "dateTime", label: "DATE | TIME" },
  { key: "patientStatus", label: "PATIENT STATUS" },
  { key: "medication", label: "MEDICATION" },
  { key: "quantity", label: "QTY" },
  { key: "amount", label: "AMOUNT" },
  { key: "dispensedBy", label: "DISPENSED BY" },
];

/**
 * Gen Consult >> Pharmacy Dispense
 * No form boxes to fill for either Nurse or Clinician.
 * Details table only with columns: S/N | Date/Time | Px Status | Medication | Qty | Amount | Dispensed By
 */
export default function PharmacyDispenses() {
  const { history } = useMedicalTable("PHARMACY DISPENSE");

  const tableRows = history.map((row) => ({
    ...row,
    patientStatus: row.patientStatus ?? row.patientType ?? "In-Patient",
  }));

  return (
    <div className="min-w-0 w-full space-y-4">
      <CategoryMedicalTable
        title="PHARMACY DISPENSE DETAILS"
        columns={pharmacyDispenseColumns}
        rows={tableRows}
        emptyMessage="No pharmacy dispense records yet."
      />
    </div>
  );
}
