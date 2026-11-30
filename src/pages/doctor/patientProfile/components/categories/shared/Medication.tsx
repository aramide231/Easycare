import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, MessageSquare, X } from "lucide-react";
import { useAuth } from "@doctor-shared/context/useAuth";
import {
  INTERVAL_OPTIONS,
  MEDICATION_LOOKUP,
  PERIOD_OPTIONS,
  calculateMedicationAmount,
  calculateMedicationQuantity,
  formatMedicationDisplayName,
  formatMedicationNaira,
  getIntervalLabel,
  getPeriodLabel,
  isEditableQuantityForm,
  isUnitQuantityForm,
  type MedicationLookupOption,
} from "../../../data/medicationLookup";
import {
  useMedicalTable,
} from "../../../hooks/useMedicalTable";
import { usePendingCategoryDraft } from "../../../hooks/usePendingCategoryDraft";
import NairaAmountInput from "../../category/NairaAmountInput";
import MedicationDispenseTable from "./MedicationDispenseTable";
import {
  formFieldInputClass,
  formFieldSelectClass,
} from "../../../lib/formFieldStyles";

/** Row 1: Med (wide) + Strength. Rows 2–3: three equal columns per sketch. */
const MEDICATION_ENTRY_GRID_CLASS =
  "grid w-full grid-cols-1 items-end gap-4 lg:grid-cols-3";

const ADMIN_ROUTE_OPTIONS = [
  { value: "Oral", label: "Oral {swallow}" },
  { value: "Sublingual", label: "Sublingual {under the tongue}" },
  { value: "Buccal", label: "Buccal {between the cheek & gums}" },
  { value: "Rectal", label: "Rectal: {insert into rectum}" },
  { value: "Intravenous (IV)", label: "Intravenous (IV) {inject into vein}" },
  { value: "Intramuscular (IM)", label: "Intramuscular (IM) {inject into muscle tissue}" },
  { value: "Subcutaneous", label: "Subcutaneous {inject beneath the skin}" },
  { value: "Inhalation", label: "Inhalation {breathed-in through the mouth}" },
  { value: "Transdermal", label: "Transdermal {patches stuck to the skin}" },
  { value: "Cutaneous/Topical", label: "Cutaneous/Topical {apply on skin}" },
  { value: "Ocular/Otic", label: "Ocular/Otic {directly into the eyes or ears}" },
  { value: "Nasal", label: "Nasal {sprays}" },
  { value: "Vaginal", label: "Vaginal {insert into the vagina}" },
  { value: "Intrathecal", label: "Intrathecal {inject into the spinal canal}" },
];

type PickedMedication = {
  id: string;
  medication: string;
  strength: string;
  drugForm: string;
  adminRoute: string;
  dosage: string;
  interval: string;
  period: string;
  quantity: number;
  sellingPrice: number;
  lineTotal: number;
  note?: string;
};

type MedForm = {
  medication: string;
  strength: string;
  drugForm: string;
  sellingPrice: number | null;
  adminRoute: string;
  dosage: string;
  interval: string;
  period: string;
  note: string;
};

const EMPTY_FORM: MedForm = {
  medication: "",
  strength: "",
  drugForm: "",
  sellingPrice: null,
  adminRoute: "",
  dosage: "",
  interval: "",
  period: "",
  note: "",
};

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "-Select an Option-",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="min-w-0">
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`${formFieldSelectClass} pr-10 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600`}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
          aria-hidden
        />
      </div>
    </div>
  );
}

function formatPickedPrescriptionLine(item: PickedMedication): string {
  return [
    item.medication,
    item.adminRoute,
    item.dosage,
    item.interval,
    item.period,
  ]
    .filter(Boolean)
    .join(" × ");
}

function isPrescriptionCompleteForCalculation(form: MedForm): boolean {
  return (
    Boolean(form.dosage.trim()) &&
    Boolean(form.interval) &&
    Boolean(form.period)
  );
}

function hasCatalogMedicationPick(form: MedForm): boolean {
  return (
    Boolean(form.medication.trim()) &&
    form.sellingPrice !== null &&
    form.sellingPrice > 0
  );
}

function isMedicationEntryComplete(
  form: MedForm,
  quantity: number,
  amount: number
): boolean {
  return (
    hasCatalogMedicationPick(form) &&
    Boolean(form.strength.trim()) &&
    Boolean(form.adminRoute) &&
    Boolean(form.dosage.trim()) &&
    Boolean(form.interval) &&
    Boolean(form.period) &&
    quantity > 0 &&
    amount > 0
  );
}

function applyLookupToForm(
  option: MedicationLookupOption,
  prev: MedForm
): MedForm {
  return {
    ...prev,
    medication: option.name,
    strength: option.strength,
    drugForm: option.form,
    sellingPrice: option.sellingPrice,
  };
}

/**
 * Image 2: Clinician Medication Details Table
 * Columns: S/N | D | T | Px Type | Medication | Qty | Amount | Note | Clinician Name
 * With hover tooltip on Note icon (purple if note present, black if absent).
 */
function ClinicianMedicationDetailsTable() {
  const { history: medicationHistory } = useMedicalTable("MEDICATION");
  const { user } = useAuth();
  const fallbackClinician = user?.fullName ? `Dr. ${user.fullName}` : "Titilayo Ogundipe";

  const totalNairaAmount = useMemo(() => {
    return medicationHistory.reduce((sum, row) => {
      const raw = String(row.amount ?? row.lineTotal ?? "0").replace(/[^\d.]/g, "");
      const val = parseFloat(raw);
      return sum + (Number.isFinite(val) ? val : 0);
    }, 0);
  }, [medicationHistory]);

  return (
    <div className="space-y-3 pt-6 border-t border-gray-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold uppercase tracking-wide text-gray-800">
          MEDICATION DETAILS
        </h3>
        <span className="text-xs font-bold text-[#573FD1]">
          Overall Total: ₦ {totalNairaAmount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      <div className="w-full min-w-0 max-w-full overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full min-w-max border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-100 text-xs font-semibold uppercase tracking-wide text-gray-600">
              <th className="whitespace-nowrap px-3 py-2.5">S/N</th>
              <th className="whitespace-nowrap px-3 py-2.5">D | T</th>
              <th className="whitespace-nowrap px-3 py-2.5">Px Type</th>
              <th className="whitespace-nowrap px-3 py-2.5">Medication</th>
              <th className="whitespace-nowrap px-3 py-2.5 text-center">Qty</th>
              <th className="whitespace-nowrap px-3 py-2.5">Amount</th>
              <th className="whitespace-nowrap px-3 py-2.5 text-center">Note</th>
              <th className="whitespace-nowrap px-3 py-2.5">Clinician Name</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {medicationHistory.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-3 py-6 text-center text-sm text-gray-500">
                  No medication records documented yet.
                </td>
              </tr>
            ) : (
              medicationHistory.map((row, idx) => {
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
                const noteText = String(row.note ?? "").trim();
                const hasNote = noteText.length > 0;
                const clinician = String(row.clinicianName || row.doctor || row.enteredBy || fallbackClinician);
                const rawPx = String(row.patientStatus || row.patientType || "In-Px");
                const pxTypeDisplay =
                  rawPx === "In-Patient" || rawPx === "In-Px"
                    ? "In-Px"
                    : rawPx === "Out-Patient" || rawPx === "Out-Px"
                    ? "Out-Px"
                    : rawPx;

                return (
                  <tr
                    key={String(row.id ?? `clinician-med-${idx}`)}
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
                      {String(row.amount ?? "₦ 20.00")}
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
                    <td className="whitespace-nowrap px-3 py-2.5 text-gray-800">
                      {clinician}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const INITIAL_PICKED_MEDICATIONS: PickedMedication[] = [
  {
    id: "picked-seed-1",
    medication: "Acetazolamide Tablet 250mg",
    strength: "250mg",
    drugForm: "Tablet",
    adminRoute: "Intramuscular",
    dosage: "1",
    interval: "STAT (Immediately)",
    period: "4/7",
    quantity: 1,
    sellingPrice: 10,
    lineTotal: 10,
    note: "",
  },
  {
    id: "picked-seed-2",
    medication: "Acyclovir Eye ointment 0.03 5gms",
    strength: "0.03 5gms",
    drugForm: "Eye ointment",
    adminRoute: "Oral",
    dosage: "1",
    interval: "ONCE (Single dose)",
    period: "3/7",
    quantity: 1,
    sellingPrice: 500,
    lineTotal: 500,
    note: "",
  },
];

type Props = {
  nurse?: boolean;
  category?: string | null;
};

export default function Medication({ nurse = false }: Props) {
  const { user } = useAuth();
  const isNurse =
    nurse ||
    user?.userRole?.toLowerCase() === "nurse" ||
    user?.roles?.includes("nurse");

  const [medForm, setMedForm] = useState<MedForm>(EMPTY_FORM);
  const [quantityInput, setQuantityInput] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [picked, setPicked] = useState<PickedMedication[]>(INITIAL_PICKED_MEDICATIONS);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredOptions = useMemo(() => {
    const query = medForm.medication.trim().toLowerCase();
    if (!query) return MEDICATION_LOOKUP;
    return MEDICATION_LOOKUP.filter((option) =>
      option.name.toLowerCase().includes(query)
    );
  }, [medForm.medication]);

  const prescriptionComplete = isPrescriptionCompleteForCalculation(medForm);

  const { computedQuantity, computedAmount } = useMemo(() => {
    if (!prescriptionComplete || medForm.sellingPrice === null) {
      return { computedQuantity: 0, computedAmount: 0 };
    }

    const calculatedQty = calculateMedicationQuantity(
      medForm.dosage,
      medForm.interval,
      medForm.period,
      medForm.drugForm,
      medForm.medication
    );

    const calculatedAmt = calculateMedicationAmount(
      medForm.sellingPrice,
      calculatedQty
    );

    return {
      computedQuantity: calculatedQty,
      computedAmount: calculatedAmt,
    };
  }, [
    prescriptionComplete,
    medForm.sellingPrice,
    medForm.dosage,
    medForm.interval,
    medForm.period,
    medForm.drugForm,
    medForm.medication,
  ]);

  const medicationPicked = hasCatalogMedicationPick(medForm);

  const syrupOrCreamIfApplies = useMemo(
    () =>
      medicationPicked &&
      isUnitQuantityForm(medForm.drugForm, medForm.medication),
    [medicationPicked, medForm.drugForm, medForm.medication]
  );

  const isEditableQuantity = useMemo(
    () =>
      medicationPicked &&
      isEditableQuantityForm(medForm.drugForm, medForm.medication),
    [medicationPicked, medForm.drugForm, medForm.medication]
  );

  useEffect(() => {
    if (isEditableQuantity) {
      setQuantityInput((prev) => (prev === "" ? "1" : prev));
    } else {
      setQuantityInput("");
    }
  }, [isEditableQuantity]);

  const manualQuantity = Number.parseInt(quantityInput, 10);
  const effectiveQuantity = isEditableQuantity
    ? Number.isFinite(manualQuantity) && manualQuantity > 0
      ? manualQuantity
      : 0
    : computedQuantity;
  const effectiveAmount = isEditableQuantity
    ? medForm.sellingPrice !== null && effectiveQuantity > 0
      ? medForm.sellingPrice * effectiveQuantity
      : 0
    : computedAmount;

  const canAddMedication = isMedicationEntryComplete(
    medForm,
    effectiveQuantity,
    effectiveAmount
  );

  const hasIncompleteMedicationEntry =
    medicationPicked &&
    !isMedicationEntryComplete(medForm, effectiveQuantity, effectiveAmount);

  const totalAmount = picked.reduce((sum, item) => sum + item.lineTotal, 0);

  const updateField = (name: keyof MedForm, value: string) => {
    setMedForm((prev) => {
      const next: MedForm = { ...prev, [name]: value };
      return next;
    });
  };

  const updateItemNote = (id: string, noteText: string) => {
    setPicked((prev) =>
      prev.map((item) => (item.id === id ? { ...item, note: noteText } : item))
    );
  };

  const handleMedicationSearch = (value: string) => {
    setMedForm((prev) => ({
      ...prev,
      medication: value,
      strength: "",
      drugForm: "",
      sellingPrice: null,
    }));
    setDropdownOpen(true);

    const exactMatch = MEDICATION_LOOKUP.find(
      (item) => item.name.toLowerCase() === value.trim().toLowerCase()
    );

    if (exactMatch) {
      setMedForm((prev) => applyLookupToForm(exactMatch, prev));
    }
  };

  const handleSelectMedication = (option: MedicationLookupOption) => {
    setMedForm((prev) => applyLookupToForm(option, prev));
    setDropdownOpen(false);
  };

  const clearEntryFields = useCallback(() => {
    setMedForm(EMPTY_FORM);
    setQuantityInput("");
    setDropdownOpen(false);
  }, []);

  const addMedication = () => {
    if (!canAddMedication || medForm.sellingPrice === null) return;

    const displayName = formatMedicationDisplayName(
      medForm.medication,
      medForm.strength
    );

    const sellingPrice = medForm.sellingPrice;
    const dispenseQty = effectiveQuantity;
    const lineTotal = effectiveAmount;

    setPicked((prev) => [
      ...prev,
      {
        id: `medication-${Date.now()}`,
        medication: displayName,
        strength: medForm.strength.trim(),
        drugForm: medForm.drugForm,
        adminRoute: medForm.adminRoute,
        dosage: medForm.dosage,
        interval: getIntervalLabel(medForm.interval),
        period: getPeriodLabel(medForm.period),
        quantity: dispenseQty,
        sellingPrice,
        lineTotal,
        note: medForm.note.trim(),
      },
    ]);

    clearEntryFields();
  };

  const removeMedication = (id: string) => {
    setPicked((prev) => prev.filter((item) => item.id !== id));
  };

  const clearForm = useCallback(() => {
    setPicked([]);
    clearEntryFields();
  }, [clearEntryFields]);

  usePendingCategoryDraft(
    "MEDICATION",
    () => {
      const payload =
        picked.length > 0
          ? {
              __payload__: JSON.stringify({
                medications: picked.map(({ id: _id, ...item }) => item),
                totalAmount,
              }),
            }
          : null;

      if (hasIncompleteMedicationEntry) {
        return {
          ...(payload ?? {}),
          __incomplete__: "true",
        };
      }

      return payload;
    },
    [picked, totalAmount, hasIncompleteMedicationEntry],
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

  return (
    <div className="space-y-6 text-sm">
      {/* 1. Prescription Flow on top */}
      <div className={MEDICATION_ENTRY_GRID_CLASS}>
        <div
          ref={dropdownRef}
          className="relative min-w-0 lg:col-span-2"
        >
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Medication
          </label>
          <input
            type="text"
            value={medForm.medication}
            onChange={(e) => handleMedicationSearch(e.target.value)}
            onFocus={() => setDropdownOpen(true)}
            onClick={() => setDropdownOpen(true)}
            placeholder="Type or select medication"
            className={formFieldInputClass}
          />

          {dropdownOpen && (
            <ul className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-[8px] border border-gray-200 bg-white py-1 shadow-lg">
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-2 text-sm text-gray-500">
                  No medication found
                </li>
              ) : (
                filteredOptions.map((option) => (
                  <li key={option.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectMedication(option)}
                      className="w-full px-3 py-2.5 text-left text-sm hover:bg-gray-50"
                    >
                      <span className="block truncate text-gray-800">
                        {formatMedicationDisplayName(
                          option.name,
                          option.strength
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs text-gray-500">
                        {formatMedicationNaira(option.sellingPrice)}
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
            Strength
          </label>
          <input
            type="text"
            value={medForm.strength}
            onChange={(e) => updateField("strength", e.target.value)}
            placeholder="e.g. 500MG / 1G"
            disabled={!medicationPicked}
            className={`${formFieldInputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600`}
          />
        </div>

        <div className="min-w-0">
          <SelectField
            label="Admin Route(s)"
            value={medForm.adminRoute}
            onChange={(value) => updateField("adminRoute", value)}
            disabled={!medicationPicked}
            options={ADMIN_ROUTE_OPTIONS}
          />
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Dosage
          </label>
          <input
            type="text"
            value={medForm.dosage}
            onChange={(e) => updateField("dosage", e.target.value)}
            placeholder="e.g. 1 Tab / 5ml"
            disabled={!medicationPicked}
            className={`${formFieldInputClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600`}
          />
        </div>

        <div className="min-w-0">
          <SelectField
            label="Interval(s)"
            value={medForm.interval}
            onChange={(value) => updateField("interval", value)}
            disabled={!medicationPicked}
            options={INTERVAL_OPTIONS.map((interval) => ({
              value: interval.value,
              label: interval.label,
            }))}
          />
        </div>

        <div className="min-w-0">
          <SelectField
            label="Period (Days)"
            value={medForm.period}
            onChange={(value) => updateField("period", value)}
            disabled={!medicationPicked}
            options={PERIOD_OPTIONS.map((option) => ({
              value: option.value,
              label: option.label,
            }))}
            placeholder="Select period"
          />
        </div>

        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Quantity (Qty)
          </label>
          {isEditableQuantity ? (
            <input
              type="text"
              inputMode="numeric"
              value={quantityInput}
              onChange={(e) =>
                setQuantityInput(e.target.value.replace(/[^0-9]/g, ""))
              }
              placeholder="Enter quantity"
              className={formFieldInputClass}
            />
          ) : (
            <input
              type="text"
              readOnly
              value={computedQuantity > 0 ? String(computedQuantity) : ""}
              placeholder={
                syrupOrCreamIfApplies ? "1 (Syrup/Cream)" : "Auto-calculated"
              }
              className={`${formFieldInputClass} bg-gray-100 text-gray-600`}
            />
          )}
        </div>

        <div className="flex min-w-0 items-end gap-2">
          <div className="min-w-0 flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Amount
            </label>
            <NairaAmountInput
              readOnly
              value={effectiveAmount > 0 ? String(effectiveAmount) : ""}
            />
          </div>
          <button
            type="button"
            onClick={addMedication}
            disabled={!canAddMedication}
            title={
              medicationPicked && !canAddMedication
                ? "Complete Strength, Admin Route, Dosage, Interval, and Period before adding"
                : undefined
            }
            className="h-[45px] shrink-0 whitespace-nowrap rounded-lg bg-[#573FD1] px-4 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#4a35b8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add Medication
          </button>
        </div>
      </div>

      {/* Picked Prescription List with shortened width to accommodate inline Note Box */}
      {picked.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-semibold text-gray-700">
              Current Prescription
            </h4>
          </div>

          <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
            {picked.map((item, index) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span className="w-5 shrink-0 font-medium text-gray-500">
                    {index + 1}.
                  </span>
                  {/* Shortened width of Current Prescription to accommodate the note box */}
                  <span
                    className="min-w-0 max-w-[260px] sm:max-w-[320px] md:max-w-[400px] lg:max-w-[480px] truncate font-medium text-gray-800"
                    title={formatPickedPrescriptionLine(item)}
                  >
                    {formatPickedPrescriptionLine(item)}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="shrink-0 text-xs font-semibold text-gray-600">
                    Qty {item.quantity}
                  </span>
                  <span className="min-w-[65px] text-right shrink-0 text-xs font-semibold text-gray-800">
                    {formatMedicationNaira(item.lineTotal)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeMedication(item.id)}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Remove ${item.medication}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                  {/* Note box seated cleanly within the space on the right */}
                  <div className="w-36 sm:w-44 md:w-52 shrink-0">
                    <input
                      type="text"
                      value={item.note || ""}
                      onChange={(e) => updateItemNote(item.id, e.target.value)}
                      placeholder="Note (optional)"
                      className="h-8 w-full rounded border border-gray-300 px-2.5 text-xs text-gray-800 placeholder-gray-400 focus:border-[#573FD1] focus:outline-none"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>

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

      {/* 2. Put this underneath: For Clinician, MEDICATION DETAILS table from Image 2; for Nurse, dispense status */}
      {isNurse ? (
        <MedicationDispenseTable />
      ) : (
        <ClinicianMedicationDetailsTable />
      )}
    </div>
  );
}
