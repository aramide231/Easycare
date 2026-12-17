import { postHmoCatalogCommand, type LedgerRecord } from "@/api/financial";
import SignedForm, { formValues, type FieldSpec } from "@/components/visits/SignedForm";
import { paymentMethods, reviewFields } from "./FinancialActions";

const tariff: FieldSpec[] = [
  { name: "plan_id", label: "Plan ID", type: "id" },
  { name: "expected_version", label: "Current published version (0 for the first tariff)", type: "integer", value: 0 },
  { name: "csv", label: "Tariff CSV file", type: "file" },
  { name: "approval_reference", label: "Approval reference", maxLength: 2000 },
  { name: "effective_at", label: "Effective time (Africa/Lagos)", type: "datetime-local", optional: true },
];
const remittance: FieldSpec[] = [
  { name: "provider_id", label: "Provider ID", type: "id" },
  { name: "amount", label: "Amount (NGN)", type: "decimal", maxLength: 15 },
  { name: "reference", label: "External payment reference", maxLength: 128 },
  { name: "method", label: "Payment method", choices: paymentMethods },
  { name: "payer_name", label: "Payer name" },
  { name: "received_at", label: "Payment received (Africa/Lagos)", type: "datetime-local" },
  { name: "provider", label: "Payment provider", optional: true },
  { name: "method_name", label: "Description for other payment method", optional: true },
  { name: "notes", label: "Transaction details", optional: true },
  { name: "externally_confirmed", label: "I confirmed the remittance was received", type: "checkbox" },
];

export default function HmoCatalogCommand({ kind, record, onSaved, onClose, onReload }: {
  kind: "imports" | "remittances"; record?: LedgerRecord; onSaved: () => void; onClose: () => void; onReload: () => void;
}) {
  const fields = record ? reviewFields : kind === "imports" ? tariff : remittance;
  const title = record ? kind === "imports" ? "Review tariff import" : "Review remittance"
    : kind === "imports" ? "Import tariff" : "Record remittance";
  return <SignedForm title={title} fields={fields} build={async (data) => {
    const values = formValues(fields.filter(({ type }) => type !== "file"), data);
    if (record) return { ...values, version: record.version };
    if (kind === "imports") {
      const file = data.get("csv");
      if (!(file instanceof File) || !/^[A-Za-z0-9_. -]+\.csv$/.test(file.name) || file.name.length > 128 || file.size < 1 || file.size > 1048576) {
        throw new Error("Choose a CSV up to 1 MiB with a standard filename.");
      }
      const csv_content = await file.text();
      return { ...values, filename: file.name, csv_content };
    }
    const { provider, method_name, notes, ...payload } = values;
    return { ...payload, transaction_details: { ...(provider ? { provider } : {}), ...(method_name ? { method_name } : {}),
      notes: notes || "External remittance confirmed" } };
  }} send={(input, key) => postHmoCatalogCommand(kind, input, key, record)} onSaved={onSaved} onClose={onClose} onReload={onReload}>
    {!record && kind === "imports" && <p className="text-sm text-gray-600">
      CSV columns: item_type, item_code, currency, unit_price, preauth_required
    </p>}
  </SignedForm>;
}
