import { useCallback, useContext, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useAuth } from "@doctor-shared/context/useAuth";
import { categoryDetailsTitle } from "../../../config/categoryFieldTypes";
import { HealthCategoryContext } from "../../../lib/categoryStorage";
import { useMedicalTable } from "../../../hooks/useMedicalTable";
import { usePendingCategoryDraft } from "../../../hooks/usePendingCategoryDraft";
import CategoryMedicalTable from "../../category/CategoryMedicalTable";
import {
  formFieldSelectClass,
  formFieldTextareaClass,
} from "../../../lib/formFieldStyles";

const SHIFT_OPTIONS = ["Emergency", "Morning", "Afternoon", "Night"];

const reportTableColumns = [
  { key: "sn", label: "S/N" },
  { key: "dateTime", label: "D|T" },
  { key: "patientStatus", label: "Px Status" },
  { key: "comment", label: "Report" },
  { key: "shift", label: "Shift" },
  { key: "ward", label: "Ward" },
  { key: "nurse", label: "Nurse" },
];

function resolveReportTableKey(cat?: string | null): string {
  if (cat === "Ante Natal Care") return "ANC:REPORT WRITING";
  if (cat === "Child Birth") return "CHILDBIRTH:REPORT WRITING";
  if (cat === "Surgical") return "SURGICAL:REPORT WRITING";
  return "REPORT WRITING";
}

type Props = {
  nurse?: boolean;
  category?: string | null;
};

export default function ReportWriting({ nurse = false, category }: Props) {
  const { user } = useAuth();
  const activeCategory = category ?? useContext(HealthCategoryContext);
  const isNurse = nurse || user?.role === "nurse";
  const tableKey = resolveReportTableKey(activeCategory);

  const [comment, setComment] = useState("");
  const [shift, setShift] = useState("");

  const { history, save } = useMedicalTable(tableKey);

  const clearForm = useCallback(() => {
    setComment("");
    setShift("");
  }, []);

  usePendingCategoryDraft(
    tableKey,
    () => {
      if (!comment.trim() && !shift) return null;
      return {
        comment: comment.trim(),
        shift: shift || "Morning",
        ward: "Children Ward (Bed 3)",
        patientStatus: "In-Patient",
        nurse: user?.fullName || "Titilayo Aderebi",
        enteredBy: user?.fullName || "Titilayo Aderebi",
      };
    },
    [comment, shift, user?.fullName, tableKey],
    clearForm
  );

  const handleSave = () => {
    if (!comment.trim()) return;

    save({
      comment: comment.trim(),
      shift: shift || "Morning",
      ward: "Children Ward (Bed 3)",
      patientStatus: "In-Patient",
      nurse: user?.fullName || "Titilayo Aderebi",
      enteredBy: user?.fullName || "Titilayo Aderebi",
    });

    clearForm();
  };

  const tableRows = history.map((row, idx) => ({
    ...row,
    sn: `${idx + 1}.`,
    patientStatus: row.patientStatus ?? row.patientType ?? "In-Patient",
    ward: row.ward ?? row.assignedBed ?? "Children Ward (Bed 3)",
    shift: row.shift ?? "Morning",
    nurse: row.nurse ?? row.enteredBy ?? "Titilayo Aderebi",
  }));

  const title = "REPORT WRITING DETAILS";

  return (
    <div className="space-y-6 text-sm">
      {/* For Nursing Module: Report Writing Form matching Image 2 */}
      {isNurse && (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-xs">
          <div className="border-b border-gray-200 pb-3 mb-4">
            <h2 className="text-base font-bold text-gray-900">Report Writing</h2>
          </div>

          <div className="space-y-4">
            <div>
              <textarea
                rows={6}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="enter report(s) here"
                className="w-full rounded-2xl border-2 border-[#573FD1]/35 p-3.5 text-sm text-gray-800 placeholder:text-purple-300 placeholder:font-normal focus:border-[#573FD1] focus:ring-1 focus:ring-[#573FD1] focus:outline-none transition-all resize-y min-h-[140px]"
              />
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="w-full sm:w-64">
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Shift
                </label>
                <div className="relative">
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value)}
                    className="h-10 w-full appearance-none rounded-lg border border-gray-300 bg-white pl-3 pr-10 text-sm font-medium text-gray-800 shadow-xs focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
                  >
                    <option value="">Dropdown</option>
                    {SHIFT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
                    aria-hidden
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Ward
                </label>
                <div className="inline-flex h-10 min-w-[200px] items-center justify-center rounded-lg bg-gray-500 px-6 text-sm font-medium text-white shadow-xs">
                  Children Ward (Bed 3)
                </div>
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={!comment.trim()}
                className="rounded-lg bg-[#573FD1] px-14 py-2.5 text-base font-semibold text-white shadow-xs hover:bg-[#4a35b8] active:scale-[0.99] transition-all disabled:cursor-not-allowed disabled:opacity-50"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Details Table with horizontal scrolling (both Clinician and Nurse) */}
      <CategoryMedicalTable
        title={title}
        columns={reportTableColumns}
        rows={tableRows}
        wrapColumns={["comment"]}
        emptyMessage="No report writing entries documented yet."
      />
    </div>
  );
}
