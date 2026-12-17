import { useState } from "react";
import { ApiError, apiFetch } from "@/api/client/apClient";
import { pharmacyRows } from "@/api/pharmacy";
import { useAuth } from "@/context/AuthContext";
import SignedForm, { fieldText, formValues, type FieldSpec } from "@/components/visits/SignedForm";
import { control, LoadState, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { amount, RecordTable, text, when } from "@/pages/financial/FinancialRecords";
import { PharmacyCard } from "./PharmacyRecords";

type Kind = "packs" | "stores" | "batches" | "drugs" | "prices" | "units" | "access";
type CatalogRow = { id: number; version: number; catalog: string; [key: string]: unknown };
const titles: Record<Kind, string> = { drugs: "Medications", batches: "Batches", packs: "Pack Sizes", stores: "Stores", prices: "Medication Prices", units: "Base Units", access: "Store Access" };
const approval: FieldSpec = { name: "approval_reference", label: "Approval reference", maxLength: 2000 };
const identityFields: FieldSpec[] = [{ name: "code", label: "Code", maxLength: 64 }, { name: "name", label: "Name" }];
const drugFields: FieldSpec[] = [
  ...identityFields, { name: "quantity_scale", label: "Quantity decimal places (0–6)", type: "integer", value: 0 },
  { name: "generic_name", label: "Generic name", optional: true }, { name: "brand_name", label: "Brand name", optional: true },
  { name: "strength", label: "Strength", optional: true }, { name: "dosage_form", label: "Dosage form", optional: true },
  { name: "category", label: "Category", optional: true }, approval,
];
const priceFields: FieldSpec[] = [
  { name: "kind", label: "Price type", choices: ["cost", "selling"] }, { name: "currency", label: "Currency", maxLength: 3, value: "NGN" },
  { name: "amount", label: "Unit price", type: "decimal" }, approval,
];
const activeField = (row?: CatalogRow): FieldSpec => ({
  name: "active", label: "Access", choices: ["active", "inactive"], value: row?.is_active === false ? "inactive" : "active",
});

const addTitles: Record<Kind, string> = {
  access: "Grant store access", prices: "Publish price", units: "Add base unit", drugs: "Add medication",
  batches: "Register batch", stores: "Add store", packs: "Add pack size",
};
const batchFields: FieldSpec[] = [
  { name: "batch_number", label: "Batch number", maxLength: 128 }, { name: "manufacturer", label: "Manufacturer" },
  { name: "manufactured_on", label: "Manufactured on", type: "date", optional: true },
  { name: "expires_on", label: "Expires on", type: "date" },
];
function storeFields(row?: CatalogRow): FieldSpec[] {
  return row ? [{ name: "name", label: "Store name", value: String(row.name) }, { ...activeField(row), label: "Store status" }]
    : [...identityFields, { name: "kind", label: "Store type", choices: ["main", "dispensary", "department"] },
      { name: "department_id", label: "Department ID (required for department stores)", type: "id", optional: true }];
}
function packFields(row?: CatalogRow): FieldSpec[] {
  return [
    ...(row ? [] : [identityFields[0]]),
    { name: "name", label: "Pack name", value: row && String(row.name) },
    { name: "base_quantity", label: "Base units per pack", type: "decimal", value: row && String(row.base_quantity) },
    { ...activeField(row), label: "Pack status" }, approval,
  ];
}

function CatalogForm({ kind, row, rows, units, drugs, store, onClose, onSaved, onReload }: {
  kind: Kind; row?: CatalogRow; rows: CatalogRow[]; units: CatalogRow[]; drugs: CatalogRow[]; store: number;
  onClose: () => void; onSaved: () => void; onReload: () => void;
}) {
  const fields = kind === "access" ? [{ name: "user_id", label: "Staff ID", type: "id", value: Number(row?.user_id) || undefined } as FieldSpec, activeField(row)]
    : kind === "drugs" ? row ? [{ ...activeField(row), label: "Medication status" }, approval] : drugFields
    : kind === "batches" ? batchFields : kind === "packs" ? packFields(row) : kind === "stores" ? storeFields(row)
    : kind === "prices" ? priceFields : identityFields;
  const title = !row ? addTitles[kind] : kind === "stores" ? "Update store" : kind === "packs" ? "Publish pack version"
    : kind === "access" ? "Update store access" : "Update medication status";
  return <SignedForm title={title} fields={fields} build={(data) => {
    const values = formValues(fields, data);
    if (kind === "access") {
      const userId = Number(values.user_id);
      if (row && userId !== Number(row.user_id)) throw new Error("Select the existing staff grant to update this access.");
      const existing = rows.find((entry) => Number(entry.user_id) === userId);
      if (!row && existing) throw new Error("This staff member already has a grant. Select it to update access.");
      return { userId, body: { version: row?.version ?? 0, is_active: values.active === "active" } };
    }
    if (kind === "drugs" && row) {
      return { body: { version: row.version, is_active: values.active === "active", approval_reference: values.approval_reference } };
    }
    if (kind === "stores") {
      if (row) return { body: { name: values.name, is_active: values.active === "active", version: row.version } };
      if (values.kind === "department" && !values.department_id) throw new Error("Enter the department ID.");
    }
    if (kind === "batches" || kind === "packs") {
      const drug_id = Number(row?.drug_id ?? data.get("drug_id"));
      if (kind === "batches") return { body: { ...values, drug_id } };
      const { active, ...pack } = values;
      if (!row && rows.some((item) => item.drug_id === drug_id && item.code === values.code))
        throw new Error("Select the existing pack to publish a new version.");
      return { body: { ...pack, code: row?.code ?? values.code, drug_id, is_active: active === "active", expected_version: row?.version ?? 0 } };
    }
    if (kind === "prices") {
      const drug_id = Number(data.get("drug_id"));
      const currency = String(values.currency).toUpperCase();
      const expected_version = rows.reduce((version, price) =>
        Number(price.drug_id) === drug_id && price.kind === values.kind && price.currency === currency
          ? Math.max(version, price.version) : version, 0);
      return { body: { ...values, drug_id, currency, expected_version } };
    }
    return { body: { ...values, ...(kind === "drugs" ? { base_unit_id: Number(fieldText(data, "base_unit_id")) } : {}) } };
  }} send={async ({ body, userId, reason, current_password }, key) => {
    const target = kind === "access" ? "/stock/stores/" + store + "/access/" + userId
      : "/stock/catalog/" + kind + (row && kind !== "packs" ? "/" + row.id : "");
    const response = await apiFetch<{ data: CatalogRow }>(target, {
      method: row && kind !== "packs" && kind !== "access" ? "PATCH" : "POST",
      data: { ...body, reason, current_password }, headers: { "Idempotency-Key": key },
    });
    const saved = response?.data;
    const expectedVersion = kind === "prices" ? Number((body as { expected_version: number }).expected_version) + 1 : (row?.version ?? 0) + 1;
    if (!Number.isSafeInteger(saved?.id) || saved.id < 1 || saved.catalog !== (kind === "access" ? "store-access" : kind) ||
      saved.version !== expectedVersion || (row && kind !== "packs" && saved.id !== row.id) ||
      ("drug_id" in body && saved.drug_id !== body.drug_id) || (kind === "packs" && "code" in body && saved.code !== body.code) ||
      (kind === "access" && (Number(saved.store_id) !== store || Number(saved.user_id) !== userId))) {
      throw new ApiError("The server did not confirm the catalog change.", 200, "invalid_response");
    }
    return saved;
  }} onSaved={onSaved} onReload={onReload} onClose={onClose}>
    {kind === "drugs" && !row && <label className="block text-sm">Base unit<select className={control} name="base_unit_id" required>
      <option value="">Select a base unit</option>{units.map((unit) => <option key={unit.id} value={unit.id}>{text(unit.name)}</option>)}
    </select></label>}
    {row && kind === "packs" && <p>Medication #{text(row.drug_id)} / {text(row.code)} / Version {row.version}</p>}
    {!row && ["prices", "packs", "batches"].includes(kind) && <label className="block text-sm">Medication<select className={control} name="drug_id" required>
      <option value="">Select a medication</option>{drugs.map((drug) => <option key={drug.id} value={drug.id}>{text(drug.name)} · {text(drug.code)}</option>)}
    </select></label>}
  </SignedForm>;
}

export default function StockCatalogManagement() {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const [kind, setKind] = useState<Kind>("drugs");
  const [store, setStore] = useState(0);
  const [form, setForm] = useState<{ row?: CatalogRow }>();
  const [notice, setNotice] = useState("");
  const canView = permissions.includes("stock.catalog.view");
  const allowAccess = permissions.includes("stock.access.manage");
  const canWrite = kind === "access" ? allowAccess : permissions.includes("stock.catalog.manage");
  const path = kind === "access" ? "/stock/stores/" + store + "/access" : "/stock/catalog/" + kind;
  const rows = useLoad(path, (signal) => pharmacyRows<CatalogRow>(path, signal), canView && (kind !== "access" || allowAccess && !!store));
  const stores = useLoad("stock-access-stores", (signal) => pharmacyRows<CatalogRow>("/stock/catalog/stores", signal), canView && allowAccess && kind === "access");
  const dependencies = kind === "drugs" ? "units" : "drugs?active=1";
  const options = useLoad("stock-catalog-options:" + dependencies, (signal) =>
    pharmacyRows<CatalogRow>("/stock/catalog/" + dependencies, signal), canView && !!form && (!form.row && ["prices", "drugs", "packs", "batches"].includes(kind)));
  const close = () => setForm(undefined);
  const reload = () => { close(); rows.reload(); };
  const open = (row?: CatalogRow) => { setForm({ row }); setNotice(""); };

  return <PharmacyCard title="Pharmacy Catalog and Store Access">
    {!canView ? <p role="alert">Your account needs stock catalog access.</p> : <>
      <nav aria-label="Stock catalog" className="flex flex-wrap gap-2">
        {(Object.keys(titles) as Kind[]).filter((tab) => tab !== "access" || allowAccess).map((tab) =>
          <button key={tab} type="button" className={secondary} aria-pressed={kind === tab} disabled={!!form}
            onClick={() => { setKind(tab); setNotice(""); }}>{titles[tab]}</button>)}
      </nav>
      {kind === "access" && <><LoadState {...stores} />
        <label className="block max-w-md text-sm">Store<select className={control} value={store || ""} disabled={!!form}
          onChange={(event) => { setStore(Number(event.target.value)); setNotice(""); }}>
          <option value="">Select a store</option>{stores.data?.map((entry) => <option key={entry.id} value={entry.id}>{text(entry.name)}</option>)}
        </select></label>
      </>}
      <LoadState {...rows} />
      {notice && <p role="status">{notice}</p>}
      {canWrite && rows.data && !form && <button type="button" className={secondary} onClick={() => open()}>
        {addTitles[kind]}
      </button>}
      {form && canWrite && rows.data && <>
        <LoadState {...options} />
        {!options.loading && !options.error && <CatalogForm kind={kind} row={form.row} rows={rows.data} store={store}
          units={kind === "drugs" ? options.data ?? [] : []} drugs={options.data ?? []}
          onClose={close} onReload={reload} onSaved={() => { reload(); setNotice("The hospital server confirmed the catalog change."); }} />}
        {options.error && <button type="button" className={secondary} onClick={close}>Close form</button>}
      </>}
      {rows.data && !form && <RecordTable rows={rows.data} columns={[
        { label: "ID", cell: (row) => row.id },
        ...(kind === "batches" ? [
          { label: "Medication ID", cell: (row: CatalogRow) => text(row.drug_id) },
          { label: "Batch", cell: (row: CatalogRow) => text(row.batch_number) },
          { label: "Manufacturer", cell: (row: CatalogRow) => text(row.manufacturer) },
          { label: "Manufactured", cell: (row: CatalogRow) => text(row.manufactured_on) },
          { label: "Expires", cell: (row: CatalogRow) => text(row.expires_on) },
        ] : kind === "prices" ? [
          { label: "Medication ID", cell: (row: CatalogRow) => text(row.drug_id) },
          { label: "Type", cell: (row: CatalogRow) => text(row.kind) },
          { label: "Price", cell: (row: CatalogRow) => row.currency === "NGN" ? amount(row.amount) : text(row.currency) + " " + text(row.amount) },
          { label: "Effective", cell: (row: CatalogRow) => when(row.effective_at) },
        ] : kind === "access" ? [{ label: "Staff ID", cell: (row: CatalogRow) => text(row.user_id) }]
          : [{ label: "Code", cell: (row: CatalogRow) => text(row.code) }, { label: "Name", cell: (row: CatalogRow) => text(row.name) }]),
        ...(kind === "packs" ? [
          { label: "Medication ID", cell: (row: CatalogRow) => text(row.drug_id) },
          { label: "Base units", cell: (row: CatalogRow) => text(row.base_quantity) },
        ] : kind === "stores" ? [
          { label: "Store type", cell: (row: CatalogRow) => text(row.kind) },
          { label: "Department ID", cell: (row: CatalogRow) => text(row.department_id) },
        ] : []),
        { label: "Version", cell: (row) => row.version },
        ...(["access", "drugs", "stores", "packs"].includes(kind) ? [
          { label: "Status", cell: (row: CatalogRow) => row.is_active ? "Active" : "Inactive" },
          ...(canWrite ? [{ label: "Action", cell: (row: CatalogRow) =>
            kind === "packs" && rows.data?.some((item) => item.drug_id === row.drug_id && item.code === row.code && item.version > row.version)
              ? "Superseded" : <button type="button" className={secondary} onClick={() => open(row)}>{kind === "packs" ? "New version" : "Edit"}</button> }] : []),
        ] : []),
      ]} />}
    </>}
  </PharmacyCard>;
}
