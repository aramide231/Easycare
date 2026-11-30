import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useAuth } from "@doctor-shared/context/useAuth";
import { categoryDetailsTitle } from "../../../config/categoryFieldTypes";
import { HealthCategoryContext } from "../../../lib/categoryStorage";
import {
  PROCEDURE_LOOKUP,
  formatProcedureNaira,
  type ProcedureLookupOption,
} from "../../../data/procedureLookup";
import {
  buildBatchPendingEntry,
  useMedicalTable,
} from "../../../hooks/useMedicalTable";
import { usePendingCategoryDraft } from "../../../hooks/usePendingCategoryDraft";
import { useMedicalRemarkView } from "../../../hooks/useMedicalRemarkView";
import CategoryMedicalTable, {
  type MedicalTableRow,
} from "../../category/CategoryMedicalTable";
import MedicalRemarkViewPanel, {
  rowHasUploadedResult,
} from "../../category/MedicalRemarkViewPanel";
import NumberedSummaryList from "../../category/NumberedSummaryList";
import NairaAmountInput, {
  parseAmountDigits,
} from "../../category/NairaAmountInput";
import {
  formFieldInputClass,
  formFieldTextareaClass,
} from "../../../lib/formFieldStyles";

/** Antenatal Procedure: Dr column is at the centre (col 4 of 7). */
const ancProcedureHistoryColumns = [
  { key: "sn", label: "SN" },
  { key: "dateTime", label: "DATE | TIME" },
  { key: "patientStatus", label: "PATIENT STATUS" },
  { key: "doctor", label: "DOCTOR" },
  { key: "procedure", label: "PROCEDURE" },
  { key: "price", label: "PRICE" },
  { key: "remarks", label: "RESULT" },
];

/** Gen Consult Procedure: Dr column is last. */
const genConsultProcedureHistoryColumns = [
  { key: "sn", label: "SN" },
  { key: "dateTime", label: "DATE | TIME" },
  { key: "patientStatus", label: "PATIENT STATUS" },
  { key: "procedure", label: "PROCEDURE" },
  { key: "price", label: "PRICE" },
  { key: "remarks", label: "RESULT" },
  { key: "doctor", label: "DOCTOR" },
];

const TABLE_KEY = "PROCEDURE";
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

type SelectedProcedure = {
  id: string;
  name: string;
  amount: number;
};

type ProcedureProps = {
  /** Nurse view: no procedure ordering, only findings write-up + details table. */
  nurse?: boolean;
  category?: string | null;
};

/** Slide-out panel for documenting findings on the clicked procedure (like Flag Profile). */
function ProcedureFindingsPanel({
  open,
  onClose,
  row,
  rowIndex,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  row: MedicalTableRow | null;
  rowIndex: number;
  onConfirm: (rowIndex: number, text: string) => void;
}) {
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (open && row) {
      setDraft(String(row.findings ?? ""));
    }
  }, [open, row]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open || !row) return null;

  const createdAt = Number(row.findingsCreatedAtMs ?? row.createdAtMs ?? 0);
  const isEditable =
    !row.findings ||
    !createdAt ||
    Date.now() - createdAt <= TWENTY_FOUR_HOURS_MS;

  const handleConfirm = () => {
    if (!isEditable) {
      onClose();
      return;
    }
    onConfirm(rowIndex, draft.trim());
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[200] flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close findings panel"
        onClick={onClose}
      />
      <aside
        className="relative z-[201] flex h-full w-full max-w-lg flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-300"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold uppercase tracking-wide text-gray-900">
              Document Procedure Findings
            </h2>
            <p className="text-xs text-orange-600 font-semibold mt-0.5">
              {String(row.procedure ?? "")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-sm">
          <div className="rounded-lg border border-orange-200 bg-orange-50/50 p-3 space-y-1">
            <div className="flex justify-between text-xs text-gray-600">
              <span>Date/Time: <strong className="text-gray-900">{String(row.dateTime ?? "—")}</strong></span>
              <span>Status: <strong className="text-gray-900">{String(row.patientStatus ?? row.patientType ?? "In-Patient")}</strong></span>
            </div>
            {row.doctor ? (
              <p className="text-xs text-gray-600">
                Doctor: <strong className="text-gray-900">{String(row.doctor)}</strong>
              </p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-800">
              Procedure Findings / Notes
            </label>
            <textarea
              rows={10}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              readOnly={!isEditable}
              placeholder="Document your findings and notes on the procedure done on the patient..."
              className={`${formFieldTextareaClass} ${
                !isEditable ? "bg-gray-100 cursor-not-allowed text-gray-600" : ""
              }`}
            />
            {isEditable ? (
              <p className="mt-1.5 text-xs text-gray-500">
                You can document and edit your findings within 24 hours of documenting.
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-red-600 font-medium">
                Locked: Findings documented more than 24 hours ago cannot be edited.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
          {isEditable && (
            <button
              type="button"
              onClick={handleConfirm}
              className="rounded-lg bg-[#573FD1] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4a35b8]"
            >
              Confirm
            </button>
          )}
        </div>
      </aside>
    </div>,
    document.body
  );
}

export default function Procedure({ nurse = false, category }: ProcedureProps) {
  const activeCategory = category ?? useContext(HealthCategoryContext);
  const isAntenatal = activeCategory === "Ante Natal Care";
  const columns = isAntenatal
    ? ancProcedureHistoryColumns
    : genConsultProcedureHistoryColumns;
  const { user } = useAuth();
  const doctorName = user?.fullName ? `Dr. ${user.fullName}` : "Dr. Chibuzor";

  const [search, setSearch] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [picked, setPicked] = useState<SelectedProcedure[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Procedure findings slide-out panel state
  const [findingsModalOpen, setFindingsModalOpen] = useState(false);
  const [activeRow, setActiveRow] = useState<MedicalTableRow | null>(null);
  const [activeRowIndex, setActiveRowIndex] = useState<number>(-1);

  const { history, save } = useMedicalTable(TABLE_KEY);
  const remarkView = useMedicalRemarkView();

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return PROCEDURE_LOOKUP;
    return PROCEDURE_LOOKUP.filter((option) =>
      option.name.toLowerCase().includes(query)
    );
  }, [search]);

  const entryAmount = parseAmountDigits(amountInput);
  const totalAmount = picked.reduce((sum, item) => sum + item.amount, 0);
  const canAddProcedure = Boolean(search.trim()) && entryAmount !== null;

  const clearEntryFields = useCallback(() => {
    setSearch("");
    setAmountInput("");
    setDropdownOpen(false);
  }, []);

  const clearForm = useCallback(() => {
    setPicked([]);
    clearEntryFields();
  }, [clearEntryFields]);

  usePendingCategoryDraft(
    TABLE_KEY,
    () => {
      if (picked.length === 0) return null;

      return buildBatchPendingEntry(
        picked.map((item) => ({
          procedure: item.name,
          price: formatProcedureNaira(item.amount),
          remarks: "VIEW",
          doctor: doctorName,
          findings: "",
          hasResult: false,
        }))
      );
    },
    [picked, doctorName],
    clearForm
  );

  useEffect(() => {
    if (!dropdownOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [dropdownOpen]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setDropdownOpen(true);

    const exactMatch = PROCEDURE_LOOKUP.find(
      (option) => option.name.toLowerCase() === value.trim().toLowerCase()
    );
    if (exactMatch) {
      setAmountInput(String(exactMatch.amount));
    }
  };

  const handleSelectOption = (option: ProcedureLookupOption) => {
    setSearch(option.name);
    setAmountInput(String(option.amount));
    setDropdownOpen(false);
  };

  const handleAddProcedure = () => {
    const name = search.trim();
    if (!name || entryAmount === null) return;

    setPicked((prev) => [
      ...prev,
      {
        id: `procedure-${Date.now()}`,
        name,
        amount: entryAmount,
      },
    ]);
    clearEntryFields();
  };

  const removeProcedure = (id: string) => {
    setPicked((prev) => prev.filter((item) => item.id !== id));
  };

  const tableRows = useMemo(() => {
    return history.map((row) => ({
      ...row,
      patientStatus: row.patientStatus ?? row.patientType ?? "In-Patient",
      remarks: "VIEW",
    }));
  }, [history]);

  const handleProcedureClick = (row: MedicalTableRow, index: number) => {
    setActiveRow(row);
    setActiveRowIndex(index);
    setFindingsModalOpen(true);
  };

  const handleSaveFindings = (rowIndex: number, findingsText: string) => {
    save({
      __findingsUpdate: true,
      rowIndex,
      findings: findingsText,
      findingsBy: user?.fullName || (nurse ? "Titilayo Olayinka" : "Dr. Chibuzor"),
      findingsCreatedAtMs: activeRow?.findingsCreatedAtMs || Date.now(),
    });
  };

  return (
    <div className="space-y-6 text-sm">
      {!nurse && (
        <div className="grid w-full grid-cols-1 items-end gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(140px,2fr)_auto]">
          <div ref={dropdownRef} className="relative min-w-0">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Procedure
            </label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => setDropdownOpen(true)}
                placeholder="Type or select procedure"
                className={`${formFieldInputClass} pr-10`}
              />
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
                aria-hidden
              />
            </div>

            {dropdownOpen && (
              <ul className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-[8px] border border-gray-200 bg-white py-1 shadow-lg">
                {filteredOptions.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-gray-500">
                    No procedure found
                  </li>
                ) : (
                  filteredOptions.map((option) => (
                    <li key={option.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectOption(option)}
                        className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-gray-50"
                      >
                        <span className="text-gray-800">{option.name}</span>
                        <span className="shrink-0 text-gray-500">
                          {formatProcedureNaira(option.amount)}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>

          <div className="min-w-0">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Amount
            </label>
            <NairaAmountInput
              value={amountInput}
              onChange={setAmountInput}
            />
          </div>

          <button
            type="button"
            onClick={handleAddProcedure}
            disabled={!canAddProcedure}
            className="h-[45px] whitespace-nowrap rounded-lg bg-[#573FD1] px-4 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#4a35b8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add Procedure
          </button>
        </div>
      )}

      {picked.length > 0 && (
        <div className="space-y-2">
          <NumberedSummaryList
            items={picked.map((item) => ({
              id: item.id,
              text: item.name,
              meta: formatProcedureNaira(item.amount),
            }))}
            onRemove={removeProcedure}
          />

          <div className="flex justify-end">
            <div className="w-full max-w-xs">
              <label className="mb-1 block text-right text-sm font-medium text-gray-700">
                Total Amount
              </label>
              <NairaAmountInput
                readOnly
                value={String(totalAmount)}
                className="text-right font-semibold text-gray-900"
              />
            </div>
          </div>
        </div>
      )}

      <CategoryMedicalTable
        title={categoryDetailsTitle("PROCEDURE")}
        columns={columns}
        rows={tableRows}
        linkColumns={["remarks"]}
        onLinkClick={(row) => remarkView.openRow(row)}
        onProcedureClick={handleProcedureClick}
      />

      {/* Procedure Findings write-up drawer */}
      <ProcedureFindingsPanel
        open={findingsModalOpen}
        onClose={() => setFindingsModalOpen(false)}
        row={activeRow}
        rowIndex={activeRowIndex}
        onConfirm={handleSaveFindings}
      />

      {/* Read-only Procedure Result view panel */}
      <MedicalRemarkViewPanel
        open={remarkView.isOpen}
        onClose={remarkView.close}
        title="Procedure Report"
        subtitle={
          remarkView.selectedRow
            ? String(remarkView.selectedRow.procedure ?? "")
            : undefined
        }
        hasResult={
          remarkView.selectedRow
            ? rowHasUploadedResult(remarkView.selectedRow) ||
              Boolean(remarkView.selectedRow.findings)
            : false
        }
      >
        {remarkView.selectedRow ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-[#573FD1]/20 bg-purple-50/50 px-4 py-3">
              <p className="text-sm font-semibold text-gray-900">
                {String(remarkView.selectedRow.procedure ?? "")}
              </p>
              <p className="text-xs text-gray-600">
                {String(remarkView.selectedRow.dateTime ?? "")}
              </p>
            </div>
            {remarkView.selectedRow.findings ? (
              <div className="space-y-2">
                <p className="whitespace-pre-wrap break-words text-sm text-gray-800">
                  {String(remarkView.selectedRow.findings)}
                </p>
                <p className="text-xs text-gray-500">
                  Doctor: {String(remarkView.selectedRow.doctor ?? "—")}
                  {remarkView.selectedRow.findingsBy
                    ? ` | Documented by: ${String(remarkView.selectedRow.findingsBy)}`
                    : ""}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-700">
                Procedure findings not yet documented. Click on the orange procedure name in the details table to document findings.
              </p>
            )}
          </div>
        ) : null}
      </MedicalRemarkViewPanel>
    </div>
  );
}
