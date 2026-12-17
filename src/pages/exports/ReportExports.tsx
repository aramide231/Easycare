import { useState } from "react";
import DocumentExport, { type ExportReport } from "@/components/exports/DocumentExport";
import { control, primary } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { hospitalInput } from "@/api/visits";
import { panel } from "@/pages/financial/FinancialRecords";
import { apiFetch } from "@/api/client/apClient";
import { LoadState, useLoad } from "@/components/visits/visitWorkspace";

const reports: { key: ExportReport; label: string; permission: string }[] = [
  { key: "activity", label: "Hospital activity", permission: "reports.activity" },
  { key: "trend", label: "Activity trend", permission: "reports.activity" },
  { key: "inventory", label: "Inventory summary", permission: "reports.inventory" },
  { key: "positions", label: "Stock balances", permission: "reports.inventory" },
  { key: "movements", label: "Stock movements", permission: "reports.inventory" },
  { key: "billing", label: "Billing", permission: "reports.billing" },
  { key: "accounts", label: "Patient balances", permission: "reports.billing" },
  { key: "hmo", label: "HMO", permission: "reports.hmo" },
];
const activity = ["registry", "appointments", "encounters", "admissions", "clinical", "prescriptions",
  "care", "diagnostics", "results", "medications", "staff", "reminders", "notifications"];

export default function ReportExports() {
  const { user } = useAuth();
  const canExport = ["exports.generate", "exports.download"].every((permission) => user?.permissions?.includes(permission));
  const hasReportGrants = reports.some(({ permission }) => user?.permissions?.includes(permission));
  const options = useLoad("export-report-options", (signal) =>
    apiFetch<{ data: { available_modules: string[] } }>("/reports/options", { signal }), canExport && hasReportGrants);
  const available = options.data?.data.available_modules ?? [];
  const topics = activity.filter((module) => available.includes(module));
  const allowed = reports.filter(({ key, permission }) => user?.permissions?.includes(permission) &&
    (key === "activity" || key === "trend" ? topics.length > 0
      : key === "positions" || key === "movements" ? available.includes("inventory")
        : key === "accounts" ? available.includes("billing") : available.includes(key)));
  const [kind, setKind] = useState<ExportReport>();
  const [report, setReport] = useState<{ report_key: ExportReport; filters: Record<string, string> }>();
  const today = hospitalInput(new Date().toISOString()).slice(0, 10);
  const selected = allowed.find(({ key }) => key === kind) ?? allowed[0];
  if (!canExport || !hasReportGrants) {
    return <p role="alert">Your account needs report and export access.</p>;
  }
  return <section className={panel + " mx-auto my-6 max-w-4xl"}>
    <h1 className="text-xl font-semibold">Print and Export Reports</h1>
    <LoadState {...options} />
    {options.data && !selected && <p>No reports are available with your current access.</p>}
    {selected && <form key={selected.key} className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
      event.preventDefault();
      const filters = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([name, value]) => [name, String(value)]).filter(([, value]) => value !== ""));
      setReport({ report_key: selected.key, filters });
    }}>
      <label className="text-sm">Report<select className={control} value={selected.key} onChange={(event) => {
        setKind(event.target.value as ExportReport); setReport(undefined);
      }}>{allowed.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}</select></label>
      <label className="text-sm">From (Africa/Lagos)<input className={control} type="date" name="from_date" defaultValue={today} required /></label>
      <label className="text-sm">To (Africa/Lagos)<input className={control} type="date" name="to_date" defaultValue={today} required /></label>
      {selected.key === "trend" && <label className="text-sm">Activity<select className={control} name="module" required>
        {topics.map((module) => <option key={module}>{module}</option>)}
      </select></label>}
      {["inventory", "positions", "movements"].includes(selected.key) ? <>
        <label className="text-sm">Store ID<input className={control} type="number" name="store_id" min="1" /></label>
        <label className="text-sm">Medication ID<input className={control} type="number" name="drug_id" min="1" /></label>
      </> : <label className="text-sm">Patient ID<input className={control} type="number" name="patient_id" min="1" /></label>}
      <button className={primary}>Apply filters</button>
    </form>}
    {report && selected?.key === report.report_key && <>
      <p className="text-sm text-gray-600">{report.filters.from_date} to {report.filters.to_date}</p>
      <div className="flex flex-wrap gap-3">
        <DocumentExport input={{ kind: "report", ...report, format: "csv" }} />
        <DocumentExport input={{ kind: "report", ...report, format: "html" }} />
      </div>
    </>}
  </section>;
}
