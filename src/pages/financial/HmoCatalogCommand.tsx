import { control, LoadState, useLoad } from "@/components/visits/visitWorkspace";
import { allFinancialRows, financialCatalog, postHmoCatalogCommand, type LedgerRecord } from "@/api/financial";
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

function identityFields(record?: LedgerRecord): FieldSpec[] {
  const details = record?.details as Record<string, string> | undefined;
  const optional = (name: string, label: string, maxLength = 191): FieldSpec =>
    ({ name, label, maxLength, optional: true, value: details?.[name] });
  return [
    ...(record ? [] : [{ name: "code", label: "Code (lowercase)", maxLength: 64 }, { name: "name", label: "Name" }]),
    { name: "status", label: "Status", choices: ["active", "inactive"], value: record?.is_active === false ? "inactive" : "active" },
    { name: "preauth", label: "Preauthorization", choices: ["required", "optional"], value: record?.preauth_required ? "required" : "optional" },
    optional("phone", "Phone", 32), optional("email", "Email"), optional("contact_person", "Contact person"),
    { ...optional("address", "Address", 2000), type: "textarea" }, optional("billing_frequency", "Billing frequency", 128),
    { ...optional("treatment_guide", "Treatment guide", 2000), type: "textarea" },
  ];
}

export default function HmoCatalogCommand({ kind, record, onSaved, onClose, onReload }: {
  kind: "providers" | "plans" | "imports" | "remittances"; record?: LedgerRecord; onSaved: () => void; onClose: () => void; onReload: () => void;
}) {
  const identity = kind === "providers" || kind === "plans";
  const providers = useLoad("hmo-plan-providers", (signal) =>
    allFinancialRows((page) => financialCatalog("providers", page, signal)), kind === "plans" && !record);
  const fields = identity ? identityFields(record) : record ? reviewFields : kind === "imports" ? tariff : remittance;
  const title = identity ? (record ? "Edit " : "Add ") + (kind === "plans" ? "plan" : "provider") : record ? kind === "imports" ? "Review tariff import" : "Review remittance"
    : kind === "imports" ? "Import tariff" : "Record remittance";
  return <SignedForm title={title} fields={fields} build={async (data) => {
    const values = formValues(fields.filter(({ type }) => type !== "file"), data);
    if (identity) {
      const { code, name, status, preauth, ...details } = values;
      return { ...(record ? { version: record.version } : { code, name }),
        ...(!record && kind === "plans" ? { provider_id: Number(data.get("provider_id")) } : {}),
        is_active: status === "active", preauth_required: preauth === "required", details };
    }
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
    {record && identity && <p>{String(record.name)} ({String(record.code)})</p>}
    {!record && kind === "plans" && <>
      <LoadState {...providers} />
      <label className="block text-sm">Provider<select required className={control} name="provider_id">
        <option value="">Choose a provider</option>
        {providers.data?.map((row) => <option key={row.id} value={row.id}>{String(row.name)} ({String(row.code)})</option>)}
      </select></label>
    </>}
    {!record && kind === "imports" && <p className="text-sm text-gray-600">
      CSV columns: item_type, item_code, currency, unit_price, preauth_required
    </p>}
  </SignedForm>;
}
