import { useContext, useMemo } from "react";
import { nursingDisplayRow } from "@/pages/nurse/patient-profile/lib/recordDetails";
import {
  NursingContext,
  NursingPatientStatusContext,
} from "@/pages/nurse/patient-profile/lib/NursingContext";
import {
  groupNursingRows,
  moneyValue,
} from "@/pages/nurse/patient-profile/lib/monthlyRecords";
import type { CategoryTableColumn } from "../../config/categoryFieldTypes";

export type MedicalTableRow = Record<string, unknown>;

type Props = {
  /** Table heading, e.g. "VITAL SIGNS DETAILS". */
  title: string;
  columns: CategoryTableColumn[];
  rows: MedicalTableRow[];
  emptyMessage?: string;
  /** Shown when a cell value is empty. Defaults to "—". */
  emptyCellLabel?: string;
  /** Column keys that render as a purple VIEW link. */
  linkColumns?: string[];
  /** Fired when a VIEW link cell is clicked. */
  onLinkClick?: (row: MedicalTableRow, columnKey: string) => void;
  /** Column keys that allow wrapped / multiline cell text. */
  wrapColumns?: string[];
  /** Procedure name click handler for orange procedure link */
  onProcedureClick?: (row: MedicalTableRow, index: number) => void;
};

const DEFAULT_WRAP_COLUMNS = new Set([
  "comment",
  "comments",
  "complaint",
  "findings",
  "notes",
  "description",
  "deliveryDateTime",
  "procedureFindings",
  "ordersNote",
]);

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

  const isoMatch = dateTimeStr.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthNum = Number(isoMatch[2]);
    const monthEntry = Object.values(MONTH_NAME_MAP).find((m) => m.order === monthNum);
    if (monthEntry) {
      return {
        key: `${year}-${String(monthNum).padStart(2, "0")}`,
        label: `${monthEntry.label} ${year}`,
        sortKey: year * 100 + monthNum,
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

function parseNairaNumeric(val: unknown): number {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  const raw = String(val ?? "0").replace(/[^\d.]/g, "");
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatNairaDisplay(value: number): string {
  return `₦ ${value.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatCell(value: unknown, emptyLabel: string): string {
  if (value === null || value === undefined || value === "") return emptyLabel;
  return String(value);
}

/**
 * Shared details-table design for patient-profile categories.
 * Groups records by month with section headers, supports horizontal scrolling,
 * formats "PATIENT STATUS" uniformly, and displays "Overall Total" when an Amount/Price column is present.
 */
const MedicalTable = ({
  title,
  columns,
  rows,
  emptyMessage = "No records yet.",
  emptyCellLabel = "—",
  linkColumns = [],
  onLinkClick,
  wrapColumns = [],
  onProcedureClick,
}: Props) => {
  const nursing = useContext(NursingContext);
  const isWrapColumn = (key: string) =>
    wrapColumns.includes(key) || DEFAULT_WRAP_COLUMNS.has(key);

  const amountColIdx = useMemo(() => {
    return columns.findIndex(
      (col) =>
        col.key.toLowerCase().includes("amount") ||
        col.key.toLowerCase().includes("price") ||
        col.key.toLowerCase().includes("cost") ||
        col.key.toLowerCase().includes("linetotal") ||
        col.label.toLowerCase().includes("amount") ||
        col.label.toLowerCase().includes("price")
    );
  }, [columns]);

  const hasAmountColumn = amountColIdx !== -1;

  const monthlyGroups = useMemo(() => {
    if (rows.length === 0) return [];

    const groupsMap = new Map<
      string,
      {
        key: string;
        label: string;
        sortKey: number;
        rows: MedicalTableRow[];
        totalAmount: number;
      }
    >();

    rows.forEach((row) => {
      const dateVal = String(
        row.dateTime ??
          row.deliveryDateTime ??
          row.date ??
          row.proposedDate ??
          ""
      );
      const monthInfo = parseRowMonthGroup(dateVal);
      const amountVal = hasAmountColumn
        ? parseNairaNumeric(row[columns[amountColIdx].key] ?? row.amount ?? row.price)
        : 0;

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
  }, [rows, columns, amountColIdx, hasAmountColumn]);

  const grandTotal = useMemo(() => {
    if (!hasAmountColumn) return 0;
    return monthlyGroups.reduce((sum, g) => sum + g.totalAmount, 0);
  }, [monthlyGroups, hasAmountColumn]);

  return (
    <div className="min-w-0 w-full max-w-full border-t border-gray-200 pt-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-800">
          {title}
        </h3>
        <div className="flex items-center gap-3">
          {!nursing && hasAmountColumn && rows.length > 0 && (
            <span className="rounded-md bg-purple-50 px-3 py-1 text-xs font-semibold text-[#573FD1]">
              Overall Total: {formatNairaDisplay(grandTotal)}
            </span>
          )}
          {columns.length > 5 && (
            <span className="text-[11px] font-medium text-[#573FD1]">
              Scroll horizontally to view all columns &rarr;
            </span>
          )}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-8 text-center text-sm text-gray-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-4">
          {monthlyGroups.map((group) => (
            <div
              key={group.key}
              className="w-full min-w-0 max-w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-gray-200 bg-[#573FD1]/10 px-4 py-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#573FD1]">
                  {group.label}
                </span>
                <span className="text-xs font-semibold text-gray-700">
                  {group.rows.length} {group.rows.length === 1 ? "Record" : "Records"}
                </span>
              </div>

              <div className="w-full max-w-full overflow-x-auto pb-2 overscroll-x-contain">
                <table className="min-w-max w-full border-collapse text-left text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50/70 text-xs font-semibold uppercase tracking-wide text-gray-600">
                    <tr>
                      {columns.map((col) => {
                        const displayLabel =
                          col.key === "patientType" && nursing
                            ? "PATIENT STATUS"
                            : col.label === "PATIENT TYPE" && !nursing
                              ? "PATIENT STATUS"
                              : col.label;
                        return (
                          <th
                            key={col.key}
                            className="whitespace-nowrap px-4 py-2.5 font-medium"
                          >
                            {displayLabel}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {group.rows.map((row, index) => (
                      <tr
                        key={String(row.id ?? `${group.key}-${index}`)}
                        className={`transition hover:bg-purple-50/20 ${
                          index % 2 === 0 ? "bg-white" : "bg-[#FAFAFA]"
                        }`}
                      >
                        {columns.map((col) => {
                          const isProcCol =
                            col.key === "procedure" || col.key === "procedureName";
                          const isResultLink =
                            linkColumns.includes(col.key) ||
                            (col.key === "remarks" &&
                              formatCell(row[col.key], emptyCellLabel) === "VIEW");

                          return (
                            <td
                              key={col.key}
                              className={`px-4 py-3 text-gray-800 ${
                                isWrapColumn(col.key)
                                  ? "max-w-xs whitespace-normal break-words"
                                  : "whitespace-nowrap"
                              }`}
                            >
                              {col.key === "sn" ? (
                                String(row.sn ?? `${index + 1}.`)
                              ) : isProcCol && onProcedureClick ? (
                                <button
                                  type="button"
                                  onClick={() => onProcedureClick(row, index)}
                                  className="text-left font-semibold text-orange-500 underline hover:text-orange-600"
                                >
                                  {formatCell(row[col.key], emptyCellLabel)}
                                </button>
                              ) : isResultLink ? (
                                <button
                                  type="button"
                                  onClick={() => onLinkClick?.(row, col.key)}
                                  className="text-sm font-semibold text-[#573FD1] hover:underline"
                                >
                                  VIEW
                                </button>
                              ) : col.key === "patientType" ||
                                col.key === "patientStatus" ? (
                                <span className="text-xs font-medium text-gray-700">
                                  {formatCell(
                                    row.patientStatus ?? row.patientType,
                                    emptyCellLabel
                                  )}
                                </span>
                              ) : (
                                formatCell(row[col.key], emptyCellLabel)
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                  {hasAmountColumn && (
                    <tfoot>
                      <tr className="border-t-2 border-gray-200 bg-gray-50 font-semibold text-gray-900">
                        <td
                          colSpan={amountColIdx}
                          className="px-4 py-2.5 text-right text-xs uppercase tracking-wide text-gray-600"
                        >
                          Total ({group.label}):
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-sm font-bold text-[#573FD1]">
                          {formatNairaDisplay(group.totalAmount)}
                        </td>
                        {columns.length - amountColIdx - 1 > 0 && (
                          <td colSpan={columns.length - amountColIdx - 1} />
                        )}
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const CategoryMedicalTable = (props: Props) => {
  const nursing = useContext(NursingContext);
  const currentStatus = useContext(NursingPatientStatusContext);
  if (!nursing) return <MedicalTable {...props} />;
  const columns = props.columns.map((col) =>
    col.key === "patientType" ? { ...col, label: "PATIENT STATUS" } : col,
  );
  if (!columns.some((col) => col.key === "patientType"))
    columns.splice(Math.min(2, columns.length), 0, {
      key: "patientType",
      label: "PATIENT STATUS",
    });
  if (
    ["PUSHING & BIRTHING DETAILS", "DELIVERY OF PLACENTA"].includes(
      props.title,
    ) &&
    !columns.some((col) => col.key === "additional")
  )
    columns.push({ key: "additional", label: "ADDITIONAL(S)" });
  const displayRows = props.rows.map((row) =>
    nursingDisplayRow(row, currentStatus),
  );
  if (
    displayRows.some((row) => row.patientCategory) &&
    !columns.some((col) => col.key === "patientCategory")
  )
    columns.push({ key: "patientCategory", label: "PATIENT TYPE" });
  if (
    displayRows.some((row) => row.bookingStatus) &&
    !columns.some((col) => col.key === "bookingStatus")
  )
    columns.push({ key: "bookingStatus", label: "BOOKING STATUS" });
  if (props.title === "DELIVERY NOTE DETAILS") {
    const extra = {
      patientType: "PATIENT STATUS",
      ega: "E.G.A",
      babyLength: "BABY LENGTH",
      headCircumference: "HEAD CIRCUMFERENCE",
      babyCondition: "BABY CONDITION",
      babyGender: "BABY GENDER",
      babyImmunization: "IMMUNIZATION",
      motherCondition: "MOTHER CONDITION",
      anyComplication: "COMPLICATIONS",
      clinician: "CLINICIAN",
      physicalExam: "PHYSICAL EXAMINATION",
      additional: "ADDITIONAL(S)",
    };
    Object.entries(extra).forEach(([key, label]) => {
      if (!columns.some((column) => column.key === key))
        columns.push({ key, label });
    });
  }
  const amountColumn = columns.find((col) =>
    ["amount", "price", "lineTotal"].includes(col.key),
  );
  const groups = groupNursingRows(displayRows);
  return (
    <div className="space-y-5">
      {amountColumn && props.rows.length > 0 && (
        <p className="text-right text-sm font-semibold text-[#573FD1]">
          Overall Total:{" "}
          {props.rows
            .reduce(
              (total, row) => total + moneyValue(row[amountColumn.key]),
              0,
            )
            .toLocaleString("en-NG", { style: "currency", currency: "NGN" })}
        </p>
      )}
      {groups.length ? (
        groups.map(([month, rows]) => (
          <MedicalTable
            key={month}
            {...props}
            title={`${props.title} — ${month}`}
            columns={columns}
            rows={rows}
          />
        ))
      ) : (
        <MedicalTable {...props} columns={columns} rows={displayRows} />
      )}
    </div>
  );
};
export default CategoryMedicalTable;
