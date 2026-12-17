import { useState, type ReactNode } from "react";
import { postFinancialCommand, type BillingAccount, type FinancialAction, type InsuranceIntake } from "@/api/financial";
import { patientId } from "@/api/patients";
import { hospitalInstant } from "@/api/visits";
import { CommandState, CommandSubmit, control, useCommand } from "@/components/visits/visitWorkspace";

const value = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
const moneyPattern = "[0-9]+(\\.[0-9]{1,2})?";
const labelClass = "block text-sm font-medium";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className={labelClass}>{label}{children}</label>;
}

function RecordIdField({ name, label }: { name: string; label: string }) {
  return <Field label={label}><input className={control} name={name} inputMode="numeric" required pattern="[1-9][0-9]*" /></Field>;
}

function savedId(data: FormData, name: string) {
  const id = patientId(value(data, name));
  if (id === null) throw new Error("Enter a saved record ID.");
  return id;
}

function PositiveAmount() {
  return <Field label="Amount (NGN)"><input className={control} name="amount" inputMode="decimal" maxLength={15} required pattern={moneyPattern} /></Field>;
}

function ReceiptFields({ method, onMethod }: { method: string; onMethod: (method: string) => void }) {
  return <>
    <PositiveAmount />
    <Field label="Receipt type"><select className={control} name="kind"><option value="payment">Payment</option><option value="deposit">Deposit</option></select></Field>
    <Field label="Method"><select className={control} name="method" value={method} onChange={(event) => onMethod(event.target.value)}>
      <option value="cash">Cash</option><option value="bank_transfer">Bank transfer</option><option value="pos">POS</option><option value="other">Other</option>
    </select></Field>
    <Field label="Payer name"><input className={control} name="payer" maxLength={191} required /></Field>
    <Field label="Payment time (Africa/Lagos)"><input className={control} name="paid" type="datetime-local" required /></Field>
    {method !== "cash" && <>
      <Field label="External transaction reference"><input className={control} name="reference" maxLength={128} required /></Field>
      <Field label="Payment provider"><input className={control} name="provider" maxLength={191} required /></Field>
      {method === "other" && <Field label="Method name"><input className={control} name="method_name" maxLength={191} required /></Field>}
      <label className="flex items-center gap-2 text-sm"><input name="confirmed" type="checkbox" required />I verified the external payment.</label>
    </>}
  </>;
}

type LedgerAction = Exclude<FinancialAction, "invoice" | "hmo.invoice" | import("./FinancialActions").ReviewAction>;

export default function LedgerCommand({ account, action, intake, record, onSaved, onReload }: {
  account: BillingAccount; action: LedgerAction; intake?: InsuranceIntake; record?: number; onSaved: () => void; onReload: () => void;
}) {
  const [method, setMethod] = useState("cash");
  const command = useCommand((body: object, key) => postFinancialCommand(account, action, body, key, record), onSaved);
  const title = { receipt: "Record receipt", allocate: "Allocate receipt credit", "hmo.coverage-create": "Verify registration coverage",
    "hmo.claim-submit": "Record submitted claim", "hmo.claim-resubmit": "Record resubmitted claim" }[action];

  function input(data: FormData) {
    const reason = value(data, "reason");
    const signature = { reason, current_password: String(data.get("password") ?? "") };
    if (action === "receipt") return { ...signature, amount: value(data, "amount"), kind: value(data, "kind"), method,
      reference: value(data, "reference") || null, payer_name: value(data, "payer"), paid_at: hospitalInstant(value(data, "paid")),
      externally_confirmed: data.has("confirmed"), transaction_details: {
        ...(method === "cash" ? { notes: reason } : { provider: value(data, "provider") }),
        ...(method === "other" ? { method_name: value(data, "method_name") } : {}),
      } };
    if (action === "allocate") return { ...signature, amount: value(data, "amount"), receipt_id: savedId(data, "receipt"),
      invoice_id: savedId(data, "invoice") };
    if (action === "hmo.coverage-create") {
      if (!intake || intake.coverage_id !== null) throw new Error("Select a pending insurance registration.");
      return { ...signature, plan_id: intake.plan_id, member_number: intake.member_number, valid_from: value(data, "from"),
        valid_until: value(data, "until"), verification_reference: value(data, "reference"),
        verified: data.has("confirmed"), verify_registration_insurance: true };
    }
    return { ...signature, ...(action === "hmo.claim-submit" ? { invoice_id: savedId(data, "invoice") } : {}),
      reference: value(data, "reference"), submitted_at: hospitalInstant(value(data, "submitted")),
      externally_submitted: data.has("confirmed") };
  }

  return <form className="space-y-3 rounded-lg border p-4" onSubmit={(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void command.submit(() => input(data));
    const password = form.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  }}>
    <h3 className="font-semibold">{title}</h3>
    <CommandState command={command} reload={onReload} />
    <fieldset disabled={command.locked} className="grid gap-3 sm:grid-cols-2">
      {action === "receipt" && <ReceiptFields method={method} onMethod={setMethod} />}
      {action === "allocate" && <><RecordIdField name="receipt" label="Receipt ID" /><RecordIdField name="invoice" label="Invoice ID" /><PositiveAmount /></>}
      {action === "hmo.coverage-create" && <>
        <Field label="Valid from"><input className={control} name="from" type="date" required /></Field>
        <Field label="Valid until"><input className={control} name="until" type="date" required /></Field>
        <Field label="Verification reference"><input className={control} name="reference" minLength={5} maxLength={2000} required /></Field>
        <label className="flex items-center gap-2 text-sm"><input name="confirmed" type="checkbox" required />I verified the membership with the HMO.</label>
      </>}
      {(action === "hmo.claim-submit" || action === "hmo.claim-resubmit") && <>
        {action === "hmo.claim-submit" && <RecordIdField name="invoice" label="Saved HMO invoice ID" />}
        <Field label="External submission reference"><input className={control} name="reference" maxLength={128} required /></Field>
        <Field label="Submission time (Africa/Lagos)"><input className={control} name="submitted" type="datetime-local" required /></Field>
        <label className="flex items-center gap-2 text-sm"><input name="confirmed" type="checkbox" required />I submitted this claim to the HMO.</label>
      </>}
      <Field label="Reason"><input className={control} name="reason" minLength={5} maxLength={2000} required /></Field>
      <Field label="Your current password"><input className={control} name="password" type="password" autoComplete="current-password" maxLength={1024} required /></Field>
    </fieldset>
    <CommandSubmit command={command} label={title} />
    <button type="button" className="ml-3 text-sm underline disabled:opacity-50" disabled={command.busy || command.uncertain}
      onClick={onReload}>Close form</button>
  </form>;
}
