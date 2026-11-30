import { useMemo } from "react";
import { ChevronDown, MessageSquare, Lock } from "lucide-react";
import { useAuth } from "@doctor-shared/context/useAuth";
import {
  MEDICATION_REMARK_OPTIONS,
  isMedicationRemarkLocked,
  updateMedicationDispenseStatus,
  useMedicalTable,
} from "../../../hooks/useMedicalTable";

const MONTH_NAME_MAP: Record<string, { label: string; order: number }> = {
  jan: { label: "January", order: 1 },
  feb: { label: "February", order: 2 },
  mar: { label: "March", order: 3 },
  apr: { label: "April", order: 4 },
  may: { label: "May", order: 5 },
  jun: { label: "June", order: 6 },
  jul: { label: "July", order: 7 },
  aug: { label: "August", order: 8 },
  sep: { label: "September", order: 9 },
  oct: { label: "October", order: 10 },
  nov: { label: "November", order: 11 },
  dec: { label: "December", order: 12 },
};

function parseRowMonthGroup(dateTimeStr: string): {
  key: string;
  label: string;
  sortKey: number;
} {
  const match = dateTimeStr.match(/\b(\d{1,2})-([A-Za-z]{3})-(\d{4})\b/);
  if (match) {
    const monthCode = match[2].toLowerCase();
    const year = Number(match[3]);
    const monthMeta = MONTH_NAME_MAP[monthCode];
    if (monthMeta) {
      return {
        key: `${year}-${String(monthMeta.order).padStart(2, "0")}`,
        label: `${monthMeta.label} ${year}`,
        sortKey: year * 100 + monthMeta.order,
      };
    }
  }
  const now = new Date();
  const monthLabel = now.toLocaleString("en-GB", { month: "long", year: "numeric" });
  return {
    key: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
    label: monthLabel,
    sortKey: now.getFullYear() * 100 + (now.getMonth() + 1),
  };
}

function parseNairaNumeric(row: Record<string, unknown>): number {
  if (typeof row.lineTotal === "number" && Number.isFinite(row.lineTotal)) {
    return row.lineTotal;
  }
  const raw = String(row.amount ?? "0").replace(/[^\d.]/g, "");
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatNairaDisplay(value: number): string {
  return `₦ ${value.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Image 3: For Nursing Module - Medication Details Table
 * Nurses have no prescription form to fill, only Medication details to work with and remarks to make.
 * Columns: S/N | D|T | Px Type | Medication | Qty | Amount | Note | Remark | Clinician | Dispensed by
 * Notes:
 *  - When user hovers on Note icon, the information is displayed (purple if entry present, black if absent)
 *  - Remark is a dropdown; selection saves and syncs to Nursing Dispenses
 *  - Remark cannot be altered after 24hr of selection
 *  - Monthly grouping implemented matching Gen Consult >> Nursing Dispenses
 */
export default function MedicationDispenseTable() {
  const { user } = useAuth();
  const { history: medicationHistory } = useMedicalTable("MEDICATION");

  const dispensedByName = user?.fullName?.trim() || "Titilayo Ogundipe";

  const monthlyGroups = useMemo(() => {
    const groupsMap = new Map<
      string,
      {
        key: string;
        label: string;
        sortKey: number;
        rows: Record<string, unknown>[];
        totalAmount: number;
      }
    >();

    medicationHistory.forEach((row) => {
      const monthInfo = parseRowMonthGroup(String(row.dateTime ?? ""));
      const amountVal = parseNairaNumeric(row);
      const existing = groupsMap.get(monthInfo.key);
      if (existing) {
        existing.rows.push(row);
        existing.totalAmount += amountVal;
      } else {
        groupsMap.set(monthInfo.key, {
          ...monthInfo,
          rows: [row],
          totalAmount: amountVal,
        });
      }
    });

    return Array.from(groupsMap.values()).sort((a, b) => b.sortKey - a.sortKey);
  }, [medicationHistory]);

  const grandTotal = useMemo(
    () => monthlyGroups.reduce((sum, g) => sum + g.totalAmount, 0),
    [monthlyGroups]
  );

  return (
    <div className="w-full min-w-0 space-y-5 text-sm">
      {/* Top Header with Overall Total */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-800">
          MEDICATION DETAILS
        </h3>
        {monthlyGroups.length > 0 && (
          <span className="text-xs font-bold text-[#573FD1]">
            Overall Total: {formatNairaDisplay(grandTotal)}
          </span>
        )}
      </div>

      {monthlyGroups.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-8 text-center text-sm text-gray-500">
          No medication records documented yet.
        </div>
      ) : (
        monthlyGroups.map((group) => (
          <div
            key={group.key}
            className="w-full min-w-0 max-w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs"
          >
            {/* Monthly Group Header Bar */}
            <div className="flex items-center justify-between border-b border-gray-200 bg-[#573FD1]/10 px-4 py-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#573FD1]">
                {group.label}
              </span>
              <span className="text-xs font-semibold text-gray-700">
                {group.rows.length} {group.rows.length === 1 ? "Record" : "Records"}
              </span>
            </div>

            {/* Table */}
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-max border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-100 text-xs font-semibold uppercase tracking-wide text-gray-600">
                    <th className="whitespace-nowrap px-3 py-2.5">S/N</th>
                    <th className="whitespace-nowrap px-3 py-2.5">D|T</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Px Type</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Medication</th>
                    <th className="whitespace-nowrap px-3 py-2.5 text-center">Qty</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Amount</th>
                    <th className="whitespace-nowrap px-3 py-2.5 text-center">Note</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Remark</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Clinician</th>
                    <th className="whitespace-nowrap px-3 py-2.5">Dispensed by</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {group.rows.map((row, idx) => {
                    const fullPrescription = String(
                      row.fullPrescription ||
                        [
                          row.medication
                            ? `${String(row.medication)}${row.strength ? ` ${String(row.strength)}` : ""}`
                            : "",
                          row.adminRoute,
                          row.dosage,
                          row.interval,
                          row.period,
                        ]
                          .filter(Boolean)
                          .join(" × ") ||
                        row.medication ||
                        "—"
                    );
                    const qtyVal = Number(row.quantity ?? row.qty ?? 1);
                    const amountVal = parseNairaNumeric(row);
                    const noteText = String(row.note ?? "").trim();
                    const hasNote = noteText.length > 0;
                    const rawPx = String(row.patientStatus || row.patientType || "In-Px");
                    const pxTypeDisplay =
                      rawPx === "In-Patient" || rawPx === "In-Px"
                        ? "In-Px"
                        : rawPx === "Out-Patient" || rawPx === "Out-Px"
                        ? "Out-Px"
                        : rawPx;

                    const remarkValue = String(row.remark ?? "");
                    const isLocked = isMedicationRemarkLocked(row);
                    const clinicianName = String(
                      row.doctor || row.clinicianName || row.enteredBy || "John Doe"
                    );
                    const rowDispensedBy = String(
                      row.dispensedBy || dispensedByName || "Titilayo Ogundipe"
                    );

                    return (
                      <tr
                        key={String(row.id ?? `${group.key}-${idx}`)}
                        className="bg-white even:bg-gray-50/80 hover:bg-purple-50/20 transition-colors"
                      >
                        <td className="whitespace-nowrap px-3 py-2.5 text-gray-800">
                          {idx + 1}.
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-gray-800">
                          {String(row.dateTime ?? "date")}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-gray-800">
                          {pxTypeDisplay}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-gray-900">
                          {fullPrescription}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-center font-medium text-gray-800">
                          Qty {qtyVal}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-medium text-gray-800">
                          {String(row.amount ?? formatNairaDisplay(amountVal))}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-center">
                          <div className="group relative inline-flex items-center justify-center">
                            <MessageSquare
                              className={`h-5 w-5 cursor-pointer transition-transform group-hover:scale-110 ${
                                hasNote ? "text-[#573FD1]" : "text-black"
                              }`}
                            />
                            <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden -translate-x-1/2 whitespace-normal rounded-md bg-gray-900 px-3 py-1.5 text-xs text-white shadow-lg group-hover:block min-w-[140px] max-w-xs text-center">
                              {hasNote ? noteText : "No note documented"}
                              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2">
                          <div className="relative min-w-[145px]">
                            <select
                              value={remarkValue}
                              disabled={isLocked}
                              onChange={(e) => {
                                updateMedicationDispenseStatus(
                                  (row.id as string) ?? idx,
                                  {
                                    remark: e.target.value,
                                    served: Boolean(e.target.value),
                                  },
                                  dispensedByName
                                );
                              }}
                              className={`h-8 w-full appearance-none rounded-md border border-[#573FD1]/40 bg-white pl-2.5 pr-7 text-xs font-medium text-gray-800 shadow-xs focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1] transition-colors ${
                                isLocked
                                  ? "cursor-not-allowed bg-gray-100 opacity-60 text-gray-500"
                                  : "hover:border-[#573FD1]"
                              }`}
                              title={
                                isLocked
                                  ? "Remark cannot be altered after 24 hours of selection"
                                  : "Select Remark"
                              }
                            >
                              <option value="">dr.down</option>
                              {MEDICATION_REMARK_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-gray-500">
                              {isLocked && <Lock className="h-3 w-3 text-gray-400" />}
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-gray-800">
                          {clinicianName}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-gray-800">
                          {rowDispensedBy}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-200 bg-gray-50 font-semibold text-gray-900">
                    <td
                      colSpan={5}
                      className="px-3 py-2.5 text-right text-xs uppercase tracking-wide text-gray-600"
                    >
                      Total Medication Amount ({group.label}):
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-sm font-bold text-[#573FD1]">
                      {formatNairaDisplay(group.totalAmount)}
                    </td>
                    <td colSpan={4} />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
