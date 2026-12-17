import { useState } from "react";
import { allFinancialRows, financialCatalog, postFinancialCommand, type BillingAccount, type FinancialAction, type LedgerRecord } from "@/api/financial";
import SignedForm, { fieldText, formValues, FormField, type FieldSpec } from "@/components/visits/SignedForm";
import { control, LoadState, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { VisitChooser } from "@/components/visits/HospitalRecords";
import type { Visit } from "@/api/visits";
import { amount, text } from "./FinancialRecords";

export const financeActions = {
  performed: ["Record performed service", "billing.sources.record"],
  "hmo.coverage-revoke": ["Revoke coverage", "hmo.coverages.verify"],
  "credit-request": ["Request credit", "billing.credits.request"],
  "refund-request": ["Request refund", "billing.refunds.request"],
  approve: ["Approve request", "billing.changes.approve"],
  reject: ["Reject request", "billing.changes.approve"],
  "hmo.preauth-create": ["Record preauthorization", "hmo.preauthorizations.record"],
  "hmo.preauth-revoke": ["Revoke preauthorization", "hmo.preauthorizations.record"],
  "hmo.decision-record": ["Record claim decision", "hmo.decisions.record"],
  "hmo.decision-review": ["Review claim decision", "hmo.decisions.approve"],
  "hmo.allocation-record": ["Record settlement allocation", "hmo.settlements.record"],
  "hmo.allocation-review": ["Review settlement allocation", "hmo.settlements.approve"],
} as const satisfies Partial<Record<FinancialAction, readonly [string, string]>>;
export type ReviewAction = keyof typeof financeActions;

const idField = (name: string, label: string): FieldSpec => ({ name, label, type: "id" });
const money = (name: string, label: string): FieldSpec => ({ name, label, type: "decimal", maxLength: 15 });
const time = (name: string, label: string): FieldSpec => ({ name, label: label + " (Africa/Lagos)", type: "datetime-local" });
export const paymentMethods = ["cash", "bank_transfer", "pos", "other"];
export const reviewFields: FieldSpec[] = [
  { name: "outcome", label: "Outcome", choices: ["accepted", "rejected"] },
  { name: "externally_verified", label: "I verified the external record", type: "checkbox" },
];
const definitions: Record<ReviewAction, FieldSpec[]> = {
  performed: [
    { name: "quantity", label: "Quantity", type: "decimal", value: "1" },
    time("occurred_at", "Performed at"), { name: "reference", label: "Service reference", maxLength: 128 },
    { name: "performed_confirmed", label: "I confirm this service was performed", type: "checkbox" },
  ],
  "hmo.coverage-revoke": [],
  "credit-request": [idField("item_id", "Invoice line ID"), money("amount", "Credit amount (NGN)"),
    { name: "replacement_quantity", label: "Corrected quantity", type: "decimal", optional: true }],
  "refund-request": [idField("receipt_id", "Receipt ID"), money("amount", "Refund amount (NGN)")],
  approve: [], reject: [],
  "hmo.preauth-create": [idField("coverage_id", "Coverage ID"),
    { name: "subject_type", label: "Subject", choices: ["service", "drug"] }, idField("subject_id", "Service or drug ID"),
    { name: "status", label: "External decision", choices: ["approved", "denied"] }, money("limit", "Approved limit (NGN)"),
    { name: "reference", label: "External reference", maxLength: 128 }, time("approved_at", "Decision time"),
    time("valid_from", "Valid from"), time("valid_until", "Valid until"), reviewFields[1]],
  "hmo.preauth-revoke": [],
  "hmo.decision-record": [idField("claim_id", "Claim ID"), idField("submission_id", "Submission ID"),
    { name: "reference", label: "External reference", maxLength: 128 }, time("occurred_at", "Decision time")],
  "hmo.decision-review": reviewFields,
  "hmo.allocation-record": [idField("claim_id", "Claim ID"), idField("remittance_id", "Remittance ID"), idField("remittance_version", "Current remittance version"),
    { name: "reference", label: "External reference", maxLength: 128 }],
  "hmo.allocation-review": [idField("remittance_version", "Current remittance version"), ...reviewFields],
};
const payout: FieldSpec[] = [
  { name: "payout_reference", label: "Voucher or transaction reference", maxLength: 128 },
  time("payout_at", "Actual payout time"), { name: "payout_method", label: "Payment method", choices: paymentMethods },
  { name: "payee_name", label: "Payee name" },
  { name: "provider", label: "Payment provider", optional: true },
  { name: "method_name", label: "Description for other payment method", optional: true },
  { name: "payout_confirmed", label: "I confirmed the refund was paid", type: "checkbox" },
];

export default function FinancialActions({ account, action, record, onSaved, onClose, onReload }: {
  account: BillingAccount; action: ReviewAction; record?: LedgerRecord; onSaved: () => void; onClose: () => void; onReload: () => void;
}) {
  const [lineCount, setLineCount] = useState(1);
  const [visit, setVisit] = useState<Visit | null>(null);
  const needsVisit = action === "performed" || action === "hmo.preauth-create";
  const services = useLoad("performed-services-catalog", (signal) =>
    allFinancialRows((page) => financialCatalog("services", page, signal)), action === "performed");
  const decision = action === "hmo.decision-record";
  const hasLines = decision || action === "hmo.allocation-record";
  const refund = action === "approve" && record?.kind === "refund";
  const fields = refund ? payout : definitions[action].map((field) =>
    action === "refund-request" && record && field.name === "receipt_id" ? { ...field, value: record.id } : field);
  return <SignedForm title={financeActions[action][0]} fields={fields} build={(data) => {
    const values = formValues(fields, data);
    if (needsVisit) {
      if (!visit || visit.patient_id !== account.patient_id) throw new Error("Choose a saved visit for this patient.");
      if (action === "performed") values.service_id = Number(data.get("service_id"));
      return { ...values, encounter_id: visit.id, encounter_version: visit.version };
    }
    if (refund) {
      const { provider, method_name, ...details } = values;
      return { ...details, payout_details: { ...(provider ? { provider } : {}), ...(method_name ? { method_name } : {}) } };
    }
    if (action === "hmo.decision-review" || action === "hmo.allocation-review") return { ...values, version: record?.version };
    if (hasLines) {
      const lines = Array.from({ length: lineCount }, (_, index) => ({
        item_id: Number(data.get("line_item_" + index)),
        ...(decision ? { approved_amount: fieldText(data, "line_amount_" + index), reason: fieldText(data, "line_reason_" + index) }
          : { amount: fieldText(data, "line_amount_" + index) }),
      }));
      return { ...values, lines };
    }
    return values;
  }} send={(data, key) => postFinancialCommand(account, action, data, key, record?.id)} onSaved={onSaved} onReload={onReload} onClose={onClose}>
    {action === "performed" && <>
      <LoadState {...services} />
      <label className="block text-sm">Service<select required className={control} name="service_id">
        <option value="">Choose a service</option>
        {services.data?.filter((row) => row.is_active !== false && !["laboratory", "radiology"].includes(String(row.category)))
          .map((row) => <option key={row.id} value={row.id}>{text(row.name)} ({text(row.code)})</option>)}
      </select></label>
    </>}
    {needsVisit && <VisitChooser value={visit} onSelect={setVisit} patient={account.patient_id} includeClosed />}
    {record && <div className="rounded-lg bg-gray-50 p-3 text-sm">
      <p>Record #{record.id}{record.kind ? " · " + text(record.kind) : ""}{record.amount ? " · " + amount(record.amount) : ""}</p>
      {Array.isArray(record.lines) && <ul>{record.lines.map((line: LedgerRecord) =>
        <li key={line.id}>Invoice line #{text(line.item_id)} · {amount(line.approved_amount ?? line.amount)}</li>)}</ul>}
    </div>}
    {hasLines && <div className="space-y-3">
      {Array.from({ length: lineCount }, (_, index) => <fieldset key={index} className="space-y-2 rounded-lg border p-3">
        <legend className="px-1 text-sm">Invoice line {index + 1}</legend>
        <FormField field={idField("line_item_" + index, "Invoice line ID")} />
        <FormField field={money("line_amount_" + index, decision ? "Approved amount (NGN)" : "Allocation amount (NGN)")} />
        {decision && <FormField field={{ name: "line_reason_" + index, label: "Line decision reason" }} />}
      </fieldset>)}
      <button className={secondary} type="button" disabled={lineCount >= 50} onClick={() => setLineCount((count) => count + 1)}>Add line</button>
      {lineCount > 1 && <button className={secondary + " ml-2"} type="button" onClick={() => setLineCount((count) => count - 1)}>Remove last line</button>}
    </div>}
  </SignedForm>;
}
