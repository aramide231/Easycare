import { useContext } from "react";
import { NursingContext } from "@/pages/nurse/patient-profile/lib/NursingContext";
import { useCallback, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useMedicalTable } from "../../../hooks/useMedicalTable";
import { usePendingCategoryDraft } from "../../../hooks/usePendingCategoryDraft";
import CategoryMedicalTable from "../../category/CategoryMedicalTable";
import {
  formFieldGridClass,
  formFieldInputClass,
  formFieldSelectClass,
  formFieldTextareaClass,
} from "../../../lib/formFieldStyles";

type PairField = {
  name: string;
  label: string;
  type?: "select";
  placeholder?: string;
};

const stageOneLabourPairFields: PairField[] = [
  {
    name: "patientType",
    label: "Patient Status",
    type: "select",
    placeholder: "-Select option-",
  },
  {
    name: "intensity",
    label: "Intensity of Contractions",
    type: "select",
    placeholder: "-Select option-",
  },
  {
    name: "cervicalDilatation",
    label: "Cervical Dilatation (4hrly)",
    placeholder: "-Input dilation-",
  },
  {
    name: "presentation",
    label: "Presentation",
    type: "select",
    placeholder: "-Select option-",
  },
  {
    name: "fhr",
    label: "Fetal Heart Rate (FHR)",
    placeholder: "-Input FHR-",
  },
  {
    name: "bloodPressure",
    label: "Blood Pressure (B.P)",
    placeholder: "-Input B.P-",
  },
];

const labourTableColumns = [
  { key: "sn", label: "SN" },
  { key: "dateTime", label: "DATE | TIME" },
  { key: "patientType", label: "PATIENT STATUS" },
  { key: "intensity", label: "INTENSITY OF CONTRACTIONS" },
  { key: "cervicalDilatation", label: "CERVICAL DILATATION (4HRLY)" },
  { key: "presentation", label: "PRESENTATION" },
  { key: "fhr", label: "FETAL HEART RATE (FHR)" },
  { key: "bloodPressure", label: "BLOOD PRESSURE (B.P)" },
  { key: "tpr", label: "T.P.R" },
  { key: "additional", label: "ADDITIONAL(S)" },
];

export default function Stage1Labour() {
  const nursing = useContext(NursingContext);
  const [stageOneLabourForm, setStageOneLabourForm] = useState<
    Record<string, string>
  >({});

  const { history: stageOneLabourHistory, save } = useMedicalTable(
    "STAGE 1: LABOUR"
  );

  const handleChange = (name: string, value: string) => {
    let nextValue = value;
    if (name === "bloodPressure") {
      nextValue = value.replace(/[^0-9/]/g, "");
    } else if (name === "cervicalDilatation" || name === "fhr") {
      nextValue = value.replace(/[^0-9.]/g, "");
    }
    setStageOneLabourForm((prev) => ({ ...prev, [name]: nextValue }));
  };

  const clearForm = useCallback(() => setStageOneLabourForm({}), []);

  usePendingCategoryDraft(
    "STAGE 1: LABOUR",
    () => {
      const hasValue = Object.values(stageOneLabourForm).some((value) =>
        value?.trim()
      );
      if (!hasValue) return null;
      return { ...stageOneLabourForm };
    },
    [stageOneLabourForm],
    clearForm
  );

  const handleSave = () => {
    const hasValue = Object.values(stageOneLabourForm).some((value) =>
      value?.trim()
    );
    if (!hasValue) return;

    save(stageOneLabourForm);
    setStageOneLabourForm({});
  };

  const renderSelectOptions = (fieldName: string) => {
    if (fieldName === "patientType") {
      return (
        <>
          <option value="Booked">Booked</option>
          <option value="UnBooked">UnBooked</option>
        </>
      );
    }

    if (fieldName === "intensity") {
      return (
        <>
          <option value="Mild">Mild</option>
          <option value="Moderate">Moderate</option>
          <option value="Severe">Severe</option>
        </>
      );
    }

    if (fieldName === "presentation") {
      return (
        <>
          <option value="Breech">Breech</option>
          <option value="Cephalic">Cephalic</option>
          <option value="Transverse">Transverse</option>
        </>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6 text-sm">
      <div className={formFieldGridClass}>
        {stageOneLabourPairFields.map((field) => (
          <div key={field.name} className="min-w-0">
            <label className="mb-1 block text-sm font-medium text-gray-700">
              {nursing && field.name === "patientType" ? "Booking Status" : field.label}
            </label>

            {field.type === "select" ? (
              <div className="relative">
                <select
                  value={stageOneLabourForm[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className={`${formFieldSelectClass} pr-10`}
                >
                  <option value="">{field.placeholder ?? "-Select option-"}</option>
                  {renderSelectOptions(field.name)}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
                  aria-hidden
                />
              </div>
            ) : (
              <input
                type="text"
                inputMode={
                  field.name === "bloodPressure" ||
                  field.name === "cervicalDilatation" ||
                  field.name === "fhr"
                    ? "numeric"
                    : undefined
                }
                value={stageOneLabourForm[field.name] || ""}
                onChange={(e) => handleChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                className={formFieldInputClass}
              />
            )}
          </div>
        ))}

        <div className="col-span-2 min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Temperature Pulse Respiration (T.P.R)
          </label>
          <input
            type="text"
            value={stageOneLabourForm.tpr || ""}
            onChange={(e) => handleChange("tpr", e.target.value)}
            placeholder="-Input TPR-"
            className={formFieldInputClass}
          />
        </div>

        <div className="col-span-2 min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Additional(s)
          </label>
          <textarea
            rows={4}
            value={stageOneLabourForm.additional || ""}
            onChange={(e) => handleChange("additional", e.target.value)}
            placeholder="Enter notes here"
            className={formFieldTextareaClass}
          />
        </div>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={handleSave}
          className="w-full max-w-xs rounded-lg bg-[#573FD1] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#4a35b8]"
        >
          Save
        </button>
      </div>

      <CategoryMedicalTable
        title="LABOUR DETAILS"
        columns={labourTableColumns}
        rows={stageOneLabourHistory}
        emptyMessage="No labour records yet."
      />
    </div>
  );
}
