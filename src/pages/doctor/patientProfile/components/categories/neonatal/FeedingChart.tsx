import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useMedicalTable } from "../../../hooks/useMedicalTable";
import { usePendingCategoryDraft } from "../../../hooks/usePendingCategoryDraft";
import CategoryMedicalTable from "../../category/CategoryMedicalTable";
import {
  formFieldGridClass,
  formFieldInputClass,
  formFieldSelectClass,
} from "../../../lib/formFieldStyles";

const FEEDING_TYPES = [
  "Direct Breast Feeding {baby feeding straight from the breast}",
  "Mother’s Own Milk/Expressed Breast Milk (MOM or EBM) {pumped or hand-expressed breast milk}",
  "Pasteurized Donor Human Milk (PDHM/DBM) {screened from a milk bank}",
  "Fortified Breast Milk (FEBM) {expressed breast milk mixed with a human milk fortifier}",
  "Infant Formula {commercial milk}",
  "Mixed Feeds {combination of breast milk & formula}",
];

const DELIVERY_METHODS = [
  "Oral / Suck {direct breastfeeding or bottle}",
  "Cup or Spoon Feeding {cup or syringe}",
  "Tube / Gavage Feeding (NGT or OGT) {delivered through a thin tube placed via the nose (nasogastric) or mouth (orogastric)}",
  "Parenteral Nutrition / IV Fluids {intravenous nutrition delivered directly into a vein}",
];

const feedingChartColumns = [
  { key: "sn", label: "SN" },
  { key: "dateTime", label: "DATE | TIME" },
  { key: "patientStatus", label: "PATIENT STATUS" },
  { key: "dob", label: "DOB" },
  { key: "birthWeight", label: "BIRTH WEIGHT (KG)" },
  { key: "currentWeight", label: "CURRENT WEIGHT (KG)" },
  { key: "dayOfLife", label: "DAY OF LIFE" },
  { key: "typeOfFeeding", label: "TYPE OF FEEDING" },
  { key: "feedingDeliveryMethod", label: "DELIVERY METHOD" },
  { key: "diapers", label: "DIAPERS" },
  { key: "feedVolumeDuration", label: "FEED VOLUME / DURATION" },
  { key: "remarks", label: "REMARKS" },
  { key: "enteredBy", label: "ENTERED BY" },
];

function calculateDayOfLife(dobStr: string): string {
  if (!dobStr) return "";
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return "";
  const now = new Date();
  const diffMs = now.getTime() - dob.getTime();
  if (diffMs < 0) return "0 days";

  const minutes = Math.floor(diffMs / (60 * 1000));
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (hours < 1) {
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  }
  if (days < 1) {
    return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  }
  if (days < 14) {
    return `${days} ${days === 1 ? "day" : "days"}`;
  }
  if (weeks < 8) {
    return `${weeks} ${weeks === 1 ? "week" : "weeks"}`;
  }
  return `${months} ${months === 1 ? "month" : "months"}`;
}

const TABLE_KEY = "FEEDING CHART";

export default function FeedingChart() {
  const [form, setForm] = useState({
    dob: "2026-02-12",
    birthWeight: "3.2",
    currentWeight: "3.4",
    dayOfLife: "",
    typeOfFeeding: "",
    feedingDeliveryMethod: "",
    diapers: "",
    feedVolumeDuration: "",
    remarks: "",
  });

  const { history, save } = useMedicalTable(TABLE_KEY);

  useEffect(() => {
    if (form.dob) {
      setForm((prev) => ({
        ...prev,
        dayOfLife: calculateDayOfLife(prev.dob),
      }));
    }
  }, [form.dob]);

  const handleChange = (name: string, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "dob") {
        next.dayOfLife = calculateDayOfLife(value);
      }
      return next;
    });
  };

  const clearForm = useCallback(() => {
    setForm({
      dob: "",
      birthWeight: "",
      currentWeight: "",
      dayOfLife: "",
      typeOfFeeding: "",
      feedingDeliveryMethod: "",
      diapers: "",
      feedVolumeDuration: "",
      remarks: "",
    });
  }, []);

  usePendingCategoryDraft(
    TABLE_KEY,
    () => {
      const hasContent = Object.values(form).some((v) => v.trim() !== "");
      if (!hasContent) return null;
      return {
        ...form,
        patientStatus: "In-Patient",
      };
    },
    [form],
    clearForm
  );

  const handleSave = () => {
    const hasContent = Object.values(form).some((v) => v.trim() !== "");
    if (!hasContent) return;

    save({
      ...form,
      patientStatus: "In-Patient",
    });

    clearForm();
  };

  const tableRows = history.map((row) => ({
    ...row,
    patientStatus: row.patientStatus ?? row.patientType ?? "In-Patient",
  }));

  return (
    <div className="space-y-6 text-sm">
      <div className={formFieldGridClass}>
        {/* 1. Date of Birth */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Date of Birth
          </label>
          <input
            type="date"
            value={form.dob}
            onChange={(e) => handleChange("dob", e.target.value)}
            className={formFieldInputClass}
          />
        </div>

        {/* 2. Birth Weight (kg) */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Birth Weight (kg)
          </label>
          <div className="relative">
            <input
              type="text"
              value={form.birthWeight}
              onChange={(e) => handleChange("birthWeight", e.target.value)}
              placeholder="-Kg-"
              className={`${formFieldInputClass} pr-10`}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">
              Kg
            </span>
          </div>
        </div>

        {/* 3. Current Weight (kg) */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Current Weight (kg)
          </label>
          <div className="relative">
            <input
              type="text"
              value={form.currentWeight}
              onChange={(e) => handleChange("currentWeight", e.target.value)}
              placeholder="-Kg-"
              className={`${formFieldInputClass} pr-10`}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">
              Kg
            </span>
          </div>
        </div>

        {/* 4. Day of Life */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Day of Life
          </label>
          <input
            type="text"
            readOnly
            value={form.dayOfLife}
            placeholder="Auto-calculated from DOB"
            className={`${formFieldInputClass} bg-gray-50 font-medium text-[#573FD1]`}
          />
        </div>

        {/* 5. Type Of Feeding */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Type Of Feeding
          </label>
          <div className="relative">
            <select
              value={form.typeOfFeeding}
              onChange={(e) => handleChange("typeOfFeeding", e.target.value)}
              className={`${formFieldSelectClass} pr-10`}
            >
              <option value="">-Select Type of Feeding-</option>
              {FEEDING_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
              aria-hidden
            />
          </div>
        </div>

        {/* 6. Feeding Delivery Method */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Feeding Delivery Method
          </label>
          <div className="relative">
            <select
              value={form.feedingDeliveryMethod}
              onChange={(e) => handleChange("feedingDeliveryMethod", e.target.value)}
              className={`${formFieldSelectClass} pr-10`}
            >
              <option value="">-Select Delivery Method-</option>
              {DELIVERY_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
              aria-hidden
            />
          </div>
        </div>

        {/* 7. Diapers */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Diapers
          </label>
          <input
            type="text"
            value={form.diapers}
            onChange={(e) => handleChange("diapers", e.target.value)}
            placeholder="-e.g. Wet x2, Dirty x1-"
            className={formFieldInputClass}
          />
        </div>

        {/* 8. Feed Volume / Duration */}
        <div className="min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Feed Volume / Duration
          </label>
          <input
            type="text"
            value={form.feedVolumeDuration}
            onChange={(e) => handleChange("feedVolumeDuration", e.target.value)}
            placeholder="milliliters (mL) or ounces (oz) OR 15 mins on left breast, 15 mins right breast"
            className={formFieldInputClass}
          />
        </div>

        {/* 9. Remarks */}
        <div className="col-span-full min-w-0">
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Remarks
          </label>
          <input
            type="text"
            value={form.remarks}
            onChange={(e) => handleChange("remarks", e.target.value)}
            placeholder="-spit-up, sleepiness, latch quality-"
            className={formFieldInputClass}
          />
        </div>
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={handleSave}
          className="w-full max-w-xs rounded-lg bg-[#573FD1] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#4a35b8]"
        >
          Save Feeding Record
        </button>
      </div>

      {/* 10. Feeding Charts Details + horizontal scrolling */}
      <CategoryMedicalTable
        title="FEEDING CHART DETAILS"
        columns={feedingChartColumns}
        rows={tableRows}
        emptyMessage="No feeding chart records documented yet."
      />
    </div>
  );
}
