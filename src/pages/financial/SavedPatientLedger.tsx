import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  allFinancialRows, billingAccount, billingPatient, billingRecords, financialRecord, hmoRecords, insuranceIntake,
  type BillingPatient, type BillingRecords, type FinancialAction, type HmoRecords, type LedgerRecord,
} from "@/api/financial";
import { patientId, patientName } from "@/api/patients";
import { canBillPatients, canBillVisits } from "@/lib/authRoutes";
import { LoadState, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { amount, displayStatus, FinancialPager, nested, panel, RecordTable, RecordValues, text, when } from "./FinancialRecords";
import { BillingPatientPicker } from "./BillingPatients";
import LedgerCommand from "./LedgerCommands";
import InvoiceCommand from "./InvoiceCommand";
import FinancialActions, { financeActions, type ReviewAction } from "./FinancialActions";
import DocumentExport from "@/components/exports/DocumentExport";

type Mode = BillingRecords | HmoRecords | "account" | "insurance";
const columnsFor = (mode: Mode): { label: string; cell: (row: LedgerRecord) => string }[] => {
  const column = (label: string, key: string, transform = text) => ({ label, cell: (row: LedgerRecord) => transform(row[key]) });
  switch (mode) {
    case "invoices": return [column("Invoice", "number"), column("Visit", "encounter_id"), column("Total", "total", amount),
      { label: "Balance due", cell: (row) => amount(nested(row.balance, "due")) }, column("Recorded", "recorded_at", when)];
    case "receipts": return [column("Receipt", "number"), column("Method", "method", displayStatus),
      column("Amount", "amount", amount), { label: "Available credit", cell: (row) => amount(nested(row.balance, "available")) },
      column("Paid", "paid_at", when)];
    case "allocations": return [column("Receipt", "receipt_id"), column("Invoice", "invoice_id"), column("Claim", "claim_id"),
      column("Remittance", "remittance_id"), column("Amount", "amount", amount), column("Recorded", "recorded_at", when)];
    case "changes": return [column("Type", "kind"), column("Amount", "amount", amount), column("Decision", "decision"), column("Recorded", "recorded_at", when)];
    case "coverages": return [column("Plan", "plan_id"), column("Member number", "member_number"), column("Valid from", "valid_from"),
      column("Valid until", "valid_until"), column("Verification reference", "verification_reference")];
    case "preauthorizations": return [column("Reference", "reference"), column("Visit", "encounter_id"), column("Status", "status"),
      column("Limit", "limit", amount), column("Decided at", "approved_at", when)];
    case "claims": return [column("Invoice", "invoice_id"), column("Recorded", "recorded_at", when)];
    case "submissions": return [column("Claim", "claim_id"), column("Reference", "reference"), column("Attempt", "sequence"), column("Submitted", "submitted_at", when)];
    case "decisions": return [column("Claim", "claim_id"), column("Reference", "reference"), column("Decided", "occurred_at", when),
      { label: "Review", cell: (row) => text(nested(row.review, "outcome") ?? "Pending") }];
    case "accommodation": return [column("Admission", "admission_id"), column("Visit", "encounter_id"), column("Status", "status"), column("Recorded", "recorded_at", when)];
    default: return [];
  }
};

function Details({ patient, selection, onClose }: { patient: number; selection: { kind: "invoice" | "claim"; id: number }; onClose: () => void }) {
  const load = useLoad(`financial-detail:${patient}:${selection.kind}:${selection.id}`,
    (signal) => financialRecord(patient, selection.kind, selection.id, signal));
  const row = load.data;
  const invoice = selection.kind === "invoice";
  const lines = row && (invoice ? row.items : row.lines);
  return <section className="space-y-3 rounded-lg border p-4">
    <div className="flex justify-between gap-3">
      <h3 className="font-semibold">{invoice ? "Invoice details" : "Claim details"}</h3>
      <button type="button" className={secondary} onClick={onClose}>Close</button>
    </div>
    <LoadState {...load} />
    {row && <RecordValues row={row} fields={invoice ? [
      { label: "Invoice number", value: text(row.number) }, { label: "Total", value: amount(row.total) },
      { label: "Outstanding", value: amount(nested(row.balance, "due")) },
    ] : [
      { label: "Invoice", value: text(row.invoice_id) }, { label: "Liability", value: amount(row.liability) },
      { label: "Approved", value: amount(row.approved) }, { label: "Settled", value: amount(row.settled) },
      { label: "Approved unpaid", value: amount(row.approved_unpaid) }, { label: "Submission", value: text(nested(row.submission, "reference")) },
      { label: "Submission ID", value: text(nested(row.submission, "id")) },
    ]} />}
    {row?.items_hidden === true && <p className="text-sm text-gray-600">Your account shows invoice amounts only, not what was charged.</p>}
    {Array.isArray(lines) && <RecordTable rows={lines as LedgerRecord[]} columns={invoice ? [
      { label: "Invoice line ID", cell: (line) => line.id },
      { label: "Description", cell: (line) => text(line.description) },
      { label: "Quantity", cell: (line) => text(line.quantity) },
      { label: "Charge", cell: (line) => amount(line.amount) },
    ] : [
      { label: "Invoice line", cell: (line) => text(line.item_id) },
      { label: "Liability", cell: (line) => amount(line.liability) },
      { label: "Approved", cell: (line) => amount(line.approved) },
      { label: "Settled", cell: (line) => amount(line.settled) },
    ]} />}
    {row && invoice && <DocumentExport input={{ kind: "invoice", format: "html", source_id: row.id }} />}
  </section>;
}

function Ledger({ patient, mode, insurer, readOnly }: { patient: BillingPatient; mode: Mode; insurer: boolean; readOnly: boolean }) {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const [page, setPage] = useState(1);
  const [action, setAction] = useState<Exclude<FinancialAction, ReviewAction>>();
  const [review, setReview] = useState<{ action: ReviewAction; row?: LedgerRecord }>();
  const [selection, setSelection] = useState<{ kind: "invoice" | "claim"; id: number }>();
  const [notice, setNotice] = useState("");
  const account = useLoad("billing-account:" + patient.id, (signal) => billingAccount(patient.id, signal));
  const intake = useLoad("hmo-intake:" + patient.id, (signal) => insuranceIntake(patient.id, signal), mode === "insurance");
  const records = useLoad(`ledger:${patient.id}:${mode}:${page}`, (signal) => insurer && mode !== "invoices" && mode !== "accommodation"
    ? hmoRecords(patient.id, mode as HmoRecords, page, signal) : billingRecords(patient.id, mode as BillingRecords, page, signal),
  Boolean(account.data?.id) && mode !== "account" && mode !== "insurance");
  const revocations = useLoad("revocations:" + patient.id, (signal) =>
    allFinancialRows((page) => hmoRecords(patient.id, "revocations", page, signal)),
    !!account.data?.id && insurer && (mode === "coverages" || mode === "preauthorizations"));
  const options: { action: Exclude<FinancialAction, ReviewAction>; label: string }[] = [];
  if (mode === "receipts" && permissions.includes("billing.receipts.record")) options.push({ action: "receipt", label: "Record receipt" });
  if (!insurer && mode === "allocations" && account.data?.id && permissions.includes("billing.allocate")) options.push({ action: "allocate", label: "Allocate credit" });
  if (!readOnly && mode === "insurance" && intake.data?.coverage_id === null && permissions.includes("hmo.coverages.verify"))
    options.push({ action: "hmo.coverage-create", label: "Verify coverage" });
  if (mode === "claims" && account.data?.id && permissions.includes("hmo.claims.submit")) options.push({ action: "hmo.claim-submit", label: "Record submitted claim" });
  if (mode === "invoices" && canBillVisits(permissions) && permissions.includes("billing.invoices.post") &&
      (!insurer || account.data?.id && permissions.includes("hmo.invoices.post")))
    options.push({ action: insurer ? "hmo.invoice" : "invoice", label: insurer ? "Post HMO invoice" : "Post self-pay invoice" });
  const refresh = () => { setAction(undefined); setReview(undefined); setSelection(undefined); account.reload(); intake.reload(); records.reload(); revocations.reload(); };
  const saved = () => { refresh(); setPage(1); setNotice("The hospital server confirmed the saved record."); };
  const columns = [{ label: "ID", cell: (row: LedgerRecord) => row.id }, ...columnsFor(mode).filter(({ label }) => mode !== "invoices" || label !== "Visit" || records.data?.data.some((row) => row.encounter_id)),
    ...(insurer && mode === "invoices" ? [{ label: "Insurer share", cell: (row: LedgerRecord) => amount(nested(row.balance, "insurer_liability")) }] : [])];
  const detail = mode === "invoices" ? "invoice" : mode === "claims" ? "claim" : null;
  const createActions: ReviewAction[] = mode === "changes" ? ["credit-request", "refund-request"]
    : insurer && mode === "preauthorizations" ? ["hmo.preauth-create"]
    : insurer && mode === "decisions" ? ["hmo.decision-record"]
    : insurer && mode === "allocations" ? ["hmo.allocation-record"] : [];
  const permitted = (command: ReviewAction) => !readOnly && permissions.includes(financeActions[command][1]) &&
    (command !== "performed" || permissions.includes("billing.catalog.view")) &&
    (command !== "performed" || permissions.includes("encounters.view")) && (command !== "hmo.preauth-create" || canBillVisits(permissions));
  const actionButton = (command: ReviewAction, row?: LedgerRecord) => permitted(command) &&
    <button type="button" key={command} className={secondary} onClick={() => {
      setReview({ action: command, row }); setNotice("");
    }}>{financeActions[command][0]}</button>;

  return <div className="space-y-4">
    <LoadState {...account} />
    {notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
    {account.data && <>
      <h2 className="font-semibold">{patientName(patient)} · {patient.mrn}</h2>
      <p className="text-sm text-gray-600">Payer: {patient.payer}</p>
      {mode === "account" && <nav className="flex flex-wrap gap-3" aria-label="Patient financial records">
        {(insurer ? [["Bill summary", "/hmo/bill-summary"], ["Claims", "/hmo/claims-processor"], ["Insurance intake", "/hmo/ins-registration-logs"], ["Verified coverages", "/hmo/coverages"], ["Preauthorizations", "/hmo/pre-authorisation-logs"], ["Decisions", "/hmo/claim-decisions"], ["Settlements", "/hmo/settlement-allocations"]] :
          [["Invoices", "/finance/invoice-logs"], ["Receipts", "/finance/receipt-logs"], ["Payment allocations", "/finance/payment-history-logs"], ["Credits and refunds", "/finance/billing-changes"]]
        ).map(([label, path]) => <Link key={path} className={secondary} to={path + "?patient=" + patient.id}>{label}</Link>)}
      </nav>}
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {(insurer ? [["Insurer liability", "insurer_liability"], ["Insurer approved", "insurer_approved"],
          ["Insurer settled", "insurer_settled"], ["Insurer outstanding", "insurer_outstanding"]] :
          [["Patient charges", "patient_charges"], ["Received", "received"], ["Outstanding", "outstanding"], ["Available credit", "available_credit"]]
        ).map(([label, key]) => <div key={key} className="rounded-lg bg-gray-50 p-3"><dt>{label}</dt>
          <dd className="font-semibold">{amount(account.data?.totals[key])}</dd></div>)}
      </dl>
      {!account.data.id && mode !== "insurance" && <p className="text-sm text-slate-600">No financial account has been recorded for this patient yet.</p>}
      {!readOnly && !action && !review && <div className="flex flex-wrap gap-2">
        {mode === "invoices" && actionButton("performed")}
        {account.data.id && createActions.map((command) => actionButton(command))}
        {options.map((option) => <button type="button" key={option.action} className={secondary}
          onClick={() => { setAction(option.action); setNotice(""); }}>{option.label}</button>)}
        {selection?.kind === "claim" && permissions.includes("hmo.claims.submit") &&
          <button type="button" className={secondary} onClick={() => { setAction("hmo.claim-resubmit"); setNotice(""); }}>Record resubmission</button>}
      </div>}
      {review && <FinancialActions key={review.action + ":" + review.row?.id} account={account.data} action={review.action}
        record={review.row} onClose={() => setReview(undefined)} onReload={refresh} onSaved={saved} />}
      {action === "invoice" || action === "hmo.invoice"
        ? <InvoiceCommand key={action + ":" + account.data.version} account={account.data} insurer={action === "hmo.invoice"} onSaved={saved} onReload={refresh} />
        : action && <LedgerCommand key={action + ":" + account.data.version + ":" + selection?.id} account={account.data} action={action}
          intake={intake.data ?? undefined} record={selection?.id} onReload={refresh} onSaved={saved} />}
    </>}
    {mode === "insurance" && <>
      <LoadState {...intake} />
      {!intake.loading && !intake.error && (intake.data ? <dl className="grid gap-3 rounded-lg border p-4 text-sm sm:grid-cols-2">
        <div><dt>Plan</dt><dd>#{intake.data.plan_id}</dd></div><div><dt>Member number</dt><dd>{intake.data.member_number}</dd></div>
        <div><dt>Captured</dt><dd>{when(intake.data.captured_at)}</dd></div>
        <div><dt>Verification</dt><dd>{intake.data.coverage_id ? "Coverage #" + intake.data.coverage_id : "Pending verification"}</dd></div>
      </dl> : <p className="text-sm text-gray-600">No insurance intake is recorded for this patient.</p>)}
    </>}
    <LoadState {...records} />
    <LoadState {...revocations} />
    {records.data && !action && !review && <>
      <RecordTable rows={records.data.data} columns={detail || ["receipts", "changes", "coverages", "preauthorizations", "decisions", "allocations"].includes(mode)
        ? [...columns, { label: "Actions", cell: (row) => <div className="flex flex-wrap gap-2">
          {detail && <button type="button" className={secondary} onClick={() => setSelection({ kind: detail, id: row.id })}>View details</button>}
          {mode === "receipts" && !insurer && <DocumentExport input={{ kind: "receipt", format: "html", source_id: row.id }} />}
          {mode === "receipts" && !insurer && actionButton("refund-request", row)}
          {mode === "changes" && !row.decision && Number(row.actor_id) !== user?.id &&
            (row.kind === "refund" || row.kind === "credit") && <>{actionButton("approve", row)}{actionButton("reject", row)}</>}
          {revocations.data && (mode === "coverages" || mode === "preauthorizations") &&
            (revocations.data.some((item) => item.kind === (mode === "coverages" ? "coverage" : "preauth") && item.record_id === row.id)
              ? "Revoked" : mode === "coverages" ? actionButton("hmo.coverage-revoke", row)
              : row.status === "approved" && actionButton("hmo.preauth-revoke", row))}
          {insurer && mode === "decisions" && Number(row.version) === 1 && Number(row.actor_id) !== user?.id && actionButton("hmo.decision-review", row)}
          {insurer && mode === "allocations" && Number(row.version) === 1 && Number(row.actor_id) !== user?.id && actionButton("hmo.allocation-review", row)}
          {insurer && ["decisions", "allocations"].includes(mode) && Array.isArray(row.lines) && <details>
            <summary>Review invoice lines</summary>
            {row.lines.map((line: LedgerRecord) => <p key={line.id}>Line #{text(line.item_id)} · {amount(line.approved_amount ?? line.amount)} {text(line.reason)}</p>)}
          </details>}
        </div> }] : columns} />
      <FinancialPager data={records.data} onPage={(next) => { setSelection(undefined); setAction(undefined); setPage(next); }} />
    </>}
    {selection && !action && !review && <Details key={selection.kind + selection.id} patient={patient.id} selection={selection} onClose={() => setSelection(undefined)} />}
  </div>;
}

export default function SavedPatientLedger({ mode = "account", insurer = false, title, readOnly = false }: {
  mode?: Mode; insurer?: boolean; title: string; readOnly?: boolean;
}) {
  const { user } = useAuth();
  const params = useParams();
  const [search] = useSearchParams();
  const [patient, setPatient] = useState<BillingPatient | null>(null);
  const permissions = user?.permissions ?? [];
  const canView = canBillPatients(permissions) &&
    (!insurer || permissions.includes("hmo.view")) && (mode !== "accommodation" || canBillVisits(permissions));
  const rawId = params.id ?? search.get("patient");
  const requested = patientId(rawId);
  const direct = useLoad("ledger-patient:" + requested, (signal) => billingPatient(requested!, signal), canView && requested !== null);
  const selected = rawId !== null && rawId !== undefined ? direct.data : patient;
  return <section className={panel}>
    <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
    {!canView ? <p role="alert">Your account needs access to these financial records.</p> : <>
      {rawId ? requested ? <LoadState {...direct} /> : <p role="alert">Choose a saved patient.</p> :
        <BillingPatientPicker value={patient} onChange={setPatient} />}
      {selected && <Ledger key={`${selected.id}:${mode}:${insurer}`} patient={selected} mode={mode} insurer={insurer} readOnly={readOnly} />}
    </>}
  </section>;
}
