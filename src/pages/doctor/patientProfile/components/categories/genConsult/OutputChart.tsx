import { useCallback, useMemo, useState } from "react";
import { categoryDetailsTitle } from "../../../config/categoryFieldTypes";
import { useMedicalTable } from "../../../hooks/useMedicalTable";
import { usePendingCategoryDraft } from "../../../hooks/usePendingCategoryDraft";
import CategoryMedicalTable from "../../category/CategoryMedicalTable";
import {
  formFieldGridClass,
  formFieldInputClass,
} from "../../../lib/formFieldStyles";

const outputTableColumns = [
  { key: "sn", label: "SN" },
  { key: "dateTime", label: "DATE | TIME" },
  { key: "patientType", label: "PATIENT STATUS" },
  { key: "gastricAspiration", label: "GASTRIC ASPIRATION" },
  { key: "blood", label: "BLOOD" },
  { key: "urine", label: "URINE" },
  { key: "vomit", label: "VOMIT" },
  { key: "stool", label: "STOOL" },
  { key: "outputTotal", label: "OUTPUT-TOTAL" },
  { key: "fluidBalance", label: "FLUID BALANCE" },
];

function parseVolume(value: string): number {
  const parsed = parseFloat(value.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function OutputChart() {
  const { history } = useMedicalTable("OUTPUT CHART");
  const { history: intakeHistory } = useMedicalTable("IN-TAKE CHART");

  const latestIntake = useMemo(() => {
    const raw = intakeHistory[0]?.intakeTotal;
    return parseVolume(String(raw ?? "0"));
  }, [intakeHistory]);

  const [form, setForm] = useState({
    gastricAspiration: "",
    blood: "",
    urine: "",
    vomit: "",
    stool: "",
    inputVolume: "",
  });

  const effectiveInput = useMemo(() => {
    if (form.inputVolume.trim() !== "") {
      return parseVolume(form.inputVolume);
    }
    return latestIntake;
  }, [form.inputVolume, latestIntake]);

  const outputTotal = useMemo(
    () =>
      parseVolume(form.gastricAspiration) +
      parseVolume(form.blood) +
      parseVolume(form.urine) +
      parseVolume(form.vomit) +
      parseVolume(form.stool),
    [form]
  );

  const fluidBalanceVal = effectiveInput - outputTotal;
  const fluidBalanceStr =
    outputTotal > 0 || effectiveInput > 0
      ? `${fluidBalanceVal > 0 ? "+" : ""}${fluidBalanceVal}`
      : "";

  const updateField = (name: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const clearForm = useCallback(
    () =>
      setForm({
        gastricAspiration: "",
        blood: "",
        urine: "",
        vomit: "",
        stool: "",
        inputVolume: "",
      }),
    []
  );

  usePendingCategoryDraft(
    "OUTPUT CHART",
    () => {
      const hasValue = Object.entries(form)
        .filter(([k]) => k !== "inputVolume")
        .some(([, value]) => value.trim());
      if (!hasValue && outputTotal <= 0) return null;
      return {
        gastricAspiration: form.gastricAspiration || "—",
        blood: form.blood || "—",
        urine: form.urine || "—",
        vomit: form.vomit || "—",
        stool: form.stool || "—",
        outputTotal: String(outputTotal),
        fluidBalance: fluidBalanceStr,
      };
    },
    [form, outputTotal, fluidBalanceStr],
    clearForm
  );

  const tableRows = history.map((row, idx) => {
    if (row.fluidBalance !== undefined && row.fluidBalance !== "") {
      return row;
    }
    const matchingIntake = parseVolume(
      String(intakeHistory[idx]?.intakeTotal ?? intakeHistory[0]?.intakeTotal ?? "0")
    );
    const out = parseVolume(String(row.outputTotal ?? "0"));
    const bal = matchingIntake - out;
    return {
      ...row,
      fluidBalance: bal > 0 ? `+${bal}` : String(bal),
    };
  });

  return (
    <div className="space-y-6">
      <div className={formFieldGridClass}>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Gastric Aspiration
          </label>
          <input
            type="text"
            value={form.gastricAspiration}
            onChange={(e) => updateField("gastricAspiration", e.target.value)}
            placeholder="Enter volume"
            className={formFieldInputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Urine
          </label>
          <input
            type="text"
            value={form.urine}
            onChange={(e) => updateField("urine", e.target.value)}
            placeholder="Enter volume"
            className={formFieldInputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Blood
          </label>
          <input
            type="text"
            value={form.blood}
            onChange={(e) => updateField("blood", e.target.value)}
            placeholder="Enter volume"
            className={formFieldInputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Vomit
          </label>
          <input
            type="text"
            value={form.vomit}
            onChange={(e) => updateField("vomit", e.target.value)}
            placeholder="Enter volume"
            className={formFieldInputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Stool
          </label>
          <input
            type="text"
            value={form.stool}
            onChange={(e) => updateField("stool", e.target.value)}
            placeholder="Enter volume"
            className={formFieldInputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Total Input (from Intake Chart)
          </label>
          <input
            type="text"
            value={form.inputVolume}
            onChange={(e) => updateField("inputVolume", e.target.value)}
            placeholder={latestIntake > 0 ? String(latestIntake) : "Enter input volume"}
            className={formFieldInputClass}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Output-Total
          </label>
          <input
            type="text"
            readOnly
            value={outputTotal > 0 ? String(outputTotal) : ""}
            placeholder="Auto-calculated"
            className={`${formFieldInputClass} bg-gray-100 font-medium text-gray-700`}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Fluid Balance (Input - Output)
          </label>
          <input
            type="text"
            readOnly
            value={fluidBalanceStr}
            placeholder={
              effectiveInput > 0 || outputTotal > 0
                ? `Input (${effectiveInput}) - Output (${outputTotal})`
                : "Auto-calculated"
            }
            className={`${formFieldInputClass} bg-gray-100 font-semibold ${
              fluidBalanceVal < 0
                ? "text-red-600"
                : fluidBalanceVal > 0
                  ? "text-emerald-700"
                  : "text-gray-700"
            }`}
          />
        </div>
      </div>

      <CategoryMedicalTable
        title={categoryDetailsTitle("OUTPUT CHART")}
        columns={outputTableColumns}
        rows={tableRows}
        emptyMessage="No output chart entries recorded yet."
      />
    </div>
  );
}
