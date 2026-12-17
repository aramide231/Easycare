import { useState } from "react";
import { Link } from "react-router-dom";
import { financialAccounts, financialReport, type BillingReport, type HmoReport } from "@/api/financial";
import { hospitalInput } from "@/api/visits";
import { LoadState, control, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { amount, FinancialPager, panel, RecordTable, text } from "./FinancialRecords";
import DocumentExport from "@/components/exports/DocumentExport";

export default function SavedFinancialReports({ mode }: { mode: "revenue" | "refunds" | "hmo" }) {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const insurer = mode === "hmo";
  const canView = permissions.includes("patients.view") && permissions.includes("billing.view") &&
    permissions.includes(insurer ? "reports.hmo" : "reports.billing") && (!insurer || permissions.includes("hmo.view"));
  const [today] = useState(() => hospitalInput(new Date().toISOString()).slice(0, 10));
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [range, setRange] = useState({ from_date: today, to_date: today });
  const filters = new URLSearchParams(range);
  const billing = useLoad("finance-report:" + filters, (signal) => financialReport<BillingReport>("billing", filters, signal), canView && !insurer);
  const hmo = useLoad("hmo-report:" + filters, (signal) => financialReport<HmoReport>("hmo", filters, signal), canView && insurer);
  const finance = billing.data?.data;
  const insurance = hmo.data?.data;
  const metrics = insurance ? [
    ["Claims submitted", text(insurance.period.distinct_claims_submitted)],
    ["Settlement allocations posted", amount(insurance.period.settlement_allocations_posted.amounts.amount)],
    ["Current insurer outstanding", amount(insurance.current.amounts.insurer_outstanding)],
  ] : finance ? mode === "refunds" ? [
    ["Recorded refunds paid", amount(finance.period.physical_refunds_paid.amounts.amount)],
    ["Credits approved", amount(finance.period.credits_approved.amounts.amount)],
  ] : [
    ["Posted charges", amount(finance.period.invoices_posted.amounts.gross_charges)],
    ["Payments received", amount(finance.period.physical_payments_received.amounts.amount)],
    ["Current patient balance", amount(finance.current.amounts.outstanding)],
  ] : [];

  return <section className={panel}>
    <h1 className="text-xl font-semibold">{insurer ? "HMO dashboard" : mode === "refunds" ? "Refunds and credits" : "Billing and revenue"}</h1>
    <nav className="flex flex-wrap gap-2" aria-label="Financial links">
      {(insurer ? [["HMO accounts", "/hmo/account-review"], ["Claims", "/hmo/claims-processor"], ["Providers and plans", "/hmo/registration"],
        ["Preauthorizations", "/hmo/pre-authorisation-logs"], ["Claim decisions", "/hmo/claim-decisions"], ["Remittances", "/hmo/remittances"], ["Settlement allocations", "/hmo/settlement-allocations"]] :
        [["Patient accounts", "/finance/account-review"], ["Invoices", "/finance/invoice-logs"], ["Receipts", "/finance/receipt-logs"], ["Credits and refunds", "/finance/billing-changes"]]
      ).map(([label, path]) => <Link key={path} className={secondary} to={path}>{label}</Link>)}
    </nav>
    {!canView ? <p role="alert">Your account needs financial reporting access.</p> : <>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); setRange({ from_date: start, to_date: end }); }}>
        <label className="text-sm">From (Africa/Lagos)<input className={control} type="date" value={start} required onChange={(event) => setStart(event.target.value)} /></label>
        <label className="text-sm">To (Africa/Lagos)<input className={control} type="date" value={end} min={start} required onChange={(event) => setEnd(event.target.value)} /></label>
        <button className={secondary}>Apply dates</button>
      </form>
      {(finance || insurance) && <div className="flex flex-wrap gap-2">
        <DocumentExport input={{ kind: "report", format: "csv", report_key: insurer ? "hmo" : "billing", filters: range }} />
        <DocumentExport input={{ kind: "report", format: "html", report_key: insurer ? "hmo" : "billing", filters: range }} />
      </div>}
      <LoadState {...(insurer ? hmo : billing)} />
      {metrics.length > 0 && <dl className="grid gap-4 md:grid-cols-3">
        {metrics.map(([label, total]) => <div key={label} className="rounded-lg border bg-violet-50 p-4">
          <dt className="text-sm text-slate-600">{label}</dt><dd className="mt-1 text-xl font-semibold">{total}</dd>
        </div>)}
      </dl>}
      {metrics.length > 0 && mode !== "refunds" && <p className="text-sm text-slate-600">Current balances include all retained transactions. Activity figures use the dates above.</p>}
    </>}
  </section>;
}

export function SavedOpenBalances() {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const canView = ["patients.view", "billing.view", "reports.billing"].every((permission) => permissions.includes(permission));
  const [page, setPage] = useState(1);
  const balances = useLoad("visible-account-balances:" + page, (signal) => financialAccounts(page, signal), canView);
  return <section className={panel}>
    <h1 className="text-xl font-semibold">Patient account balances</h1>
    {!canView ? <p role="alert">Your account needs financial reporting access.</p> : <LoadState {...balances} />}
    {balances.data && <>
      <RecordTable rows={balances.data.data} columns={[
        { label: "Account", cell: (row) => row.account_id },
        { label: "Patient", cell: (row) => <Link className="text-[#573FD1] underline" to={"/finance/account-review?patient=" + row.patient_id}>Patient #{row.patient_id}</Link> },
        { label: "Invoices", cell: (row) => row.current.invoice_count },
        { label: "Outstanding", cell: (row) => amount(row.current.amounts.outstanding) },
        { label: "Available credit", cell: (row) => amount(row.current.amounts.available_credit) },
      ]} />
      <FinancialPager data={balances.data} onPage={setPage} />
    </>}
  </section>;
}
