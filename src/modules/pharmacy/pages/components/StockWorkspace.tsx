import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { useAuthStore } from "@/store/useAuthStore";
import { usePatientLoad } from "@/components/patient/patientWorkspace";
import { useCommand } from "@/components/visits/visitWorkspace";
import { hospitalInput } from "@/api/visits";
import {
  decideStock, pharmacyRows, saveStockDraft, stockExpiryStatus, stockQuantityPattern,
  type StockAction, type StockBalance, type StockBatch, type StockDraft, type StockDrug, type StockKind,
  type StockMovement, type StockOperation, type StockStore, type StockSupplier,
} from "@/api/pharmacy";
import { actionButton, CommandState, field, PharmacyCard, PharmacyLoad, PharmacyTable, tableCell } from "./PharmacyRecords";

const kinds: Record<StockKind, string> = {
  receipt: "Purchase receipt", opening: "Opening stock", transfer: "Transfer", requisition: "Requisition",
  adjustment_in: "Increase stock", adjustment_out: "Decrease stock", damage: "Damage", expiry: "Expiry",
};
const withSource: StockKind[] = ["transfer", "requisition", "adjustment_out", "damage", "expiry"];
const withDestination: StockKind[] = ["receipt", "opening", "transfer", "requisition", "adjustment_in"];

export function StockInventory({ title, kind, movements = false, expiryOnly = false }: {
  title: string; kind?: StockStore["kind"]; movements?: boolean; expiryOnly?: boolean;
}) {
  const { user } = useAuth();
  const canView = !!user?.permissions?.includes("stock.view");
  const stores = usePatientLoad("pharmacy-stores", (signal) => pharmacyRows<StockStore>("/stock/my-stores", signal), canView);
  const [storeId, setStoreId] = useState("");
  const available = stores.data?.filter((store) => !kind || store.kind === kind) ?? [];
  const store = available.find(({ id }) => String(id) === storeId) ?? available[0];
  const path = store ? "?store_id=" + store.id : "";
  const balances = usePatientLoad("balance" + path, (signal) => pharmacyRows<StockBalance>("/stock/balances" + path, signal), canView && !!store && !movements);
  const ledger = usePatientLoad("movement" + path, (signal) => pharmacyRows<StockMovement>("/stock/movements" + path, signal), canView && !!store && movements);
  const hospitalDay = expiryOnly ? hospitalInput(new Date().toISOString()).slice(0, 10) : "";
  const stock = (balances.data ?? []).flatMap<{ row: StockBalance; status: string | null }>((row) => {
    if (!expiryOnly) return [{ row, status: null }];
    const status = stockExpiryStatus(row.expires_on, hospitalDay);
    return status && Number(row.quantity) > 0 ? [{ row, status }] : [];
  });
  if (expiryOnly) stock.sort((a, b) => a.row.expires_on.localeCompare(b.row.expires_on));
  return <PharmacyCard title={title}>
    {!canView ? <p role="alert">Your account needs stock access.</p> : <>
      <PharmacyLoad {...stores} />
      {stores.data && !available.length && <p>No stores assigned.</p>}
      {store && <label className="block max-w-md text-sm">Store<select className={field} value={store.id} onChange={(event) => setStoreId(event.target.value)}>
        {available.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select></label>}
      <PharmacyLoad {...(movements ? ledger : balances)} />
      {expiryOnly && <p className="text-sm text-gray-600">On-hand batches already expired or due within 30 days. Dates use Africa/Lagos.</p>}
      {balances.data && <PharmacyTable columns={["Medication", "Batch", "Expiry", "Stock quantity", ...(expiryOnly ? ["Status"] : [])]}>
        {stock.length ? stock.map(({ row, status }) => <tr key={row.batch_id}>
          {[row.drug_name, row.batch_number, row.expires_on, row.quantity, ...(expiryOnly ? [status] : [])].map((value, index) => <td key={index} className={tableCell}>{value}</td>)}
        </tr>) : null}
      </PharmacyTable>}
      {ledger.data && <PharmacyTable columns={["Movement", "Batch ID", "Type", "Quantity", "Recorded"]}>
        {ledger.data.length ? ledger.data.map((row) => <tr key={row.id}>{[row.id, row.batch_id, row.kind, row.quantity, row.recorded_at].map((value, index) => <td key={index} className={tableCell}>{value}</td>)}</tr>) : null}
      </PharmacyTable>}
    </>}
  </PharmacyCard>;
}

type DraftLine = { batchId: string; quantity: string; cost: string };
function StockDraftForm({ kind, stores, previous, onSaved }: { kind: StockKind; stores: StockStore[]; previous?: StockOperation; onSaved: () => void }) {
  const departmentId = useAuthStore((state) => state.user?.department?.id);
  const [source, setSource] = useState(String(previous?.source_store_id ?? ""));
  const [destination, setDestination] = useState(String(previous?.destination_store_id ?? ""));
  const [supplier, setSupplier] = useState(String(previous?.supplier_id ?? ""));
  const [lines, setLines] = useState<DraftLine[]>(() => previous?.items.map((item) => ({ batchId: String(item.batch_id), quantity: item.quantity, cost: item.unit_cost ?? "" })) ?? [{ batchId: "", quantity: "", cost: "" }]);
  const sourceStore = stores.find(({ id }) => String(id) === source);
  const destinationStore = stores.find(({ id }) => String(id) === destination);
  const receipt = kind === "receipt";
  const costRequired = receipt || kind === "opening";
  const catalog = usePatientLoad("stock-draft-catalog-" + kind, async (signal) => {
    const [drugs, batches, suppliers] = await Promise.all([
      pharmacyRows<StockDrug>("/stock/catalog/drugs?active=1", signal),
      pharmacyRows<StockBatch>("/stock/catalog/batches", signal),
      receipt ? pharmacyRows<StockSupplier>("/stock/catalog/suppliers?active=1", signal) : Promise.resolve([]),
    ]);
    return { drugs, batches, suppliers };
  });
  const balances = usePatientLoad("draft-stock-" + source, (signal) => pharmacyRows<StockBalance>("/stock/balances?store_id=" + source, signal), !!sourceStore);
  const command = useCommand((draft: StockDraft, key) => saveStockDraft(draft, key, previous), onSaved);
  const options = catalog.data?.batches.filter((batch) => catalog.data?.drugs.some(({ id }) => id === batch.drug_id)
    && (!sourceStore || balances.data?.some(({ batch_id }) => batch_id === batch.id))) ?? [];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    if (command.uncertain) { void command.submit(() => { throw new Error("Retry unavailable."); }); return; }
    if (!catalog.data || (withSource.includes(kind) && (!sourceStore || !balances.data)) || (withDestination.includes(kind) && !destinationStore)) return;
    const vendor = catalog.data.suppliers.find(({ id }) => String(id) === supplier);
    if (receipt && !vendor) return;
    void command.submit(() => ({
      kind, reason: value("reason"), reference: value("reference"),
      ...(sourceStore && { source_store_id: sourceStore.id, source_store_version: sourceStore.version }),
      ...(destinationStore && { destination_store_id: destinationStore.id, destination_store_version: destinationStore.version }),
      ...(vendor && { supplier_id: vendor.id, supplier_version: vendor.version, invoice_number: value("invoice") }),
      ...(costRequired && { currency: value("currency").toUpperCase() }),
      items: lines.map((line) => {
        const batch = options.find(({ id }) => String(id) === line.batchId);
        const drug = catalog.data?.drugs.find(({ id }) => id === batch?.drug_id);
        if (!batch || !drug) throw new Error("Choose an available batch.");
        const balance = balances.data?.find(({ batch_id }) => batch_id === batch.id);
        return { batch_id: batch.id, drug_version: drug.version, quantity: line.quantity.trim(),
          ...(costRequired && { unit_cost: line.cost.trim() }), ...(sourceStore && { source_balance_version: balance?.version ?? 0 }) };
      }),
    }));
  }

  return <form onSubmit={submit} className="space-y-4">
    <PharmacyLoad {...catalog} /><PharmacyLoad {...balances} /><CommandState command={command} reload={() => window.location.reload()} />
    <fieldset disabled={command.locked} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {withSource.includes(kind) && <label>Source store<select required className={field} value={source} onChange={(event) => { setSource(event.target.value); setLines([{ batchId: "", quantity: "", cost: "" }]); }}><option value="">Choose a store</option>{stores.filter(({ id }) => String(id) !== destination).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>}
        {withDestination.includes(kind) && <label>Destination store<select required className={field} value={destination} onChange={(event) => setDestination(event.target.value)}><option value="">Choose a store</option>{stores.filter(({ id, kind: storeKind, department_id }) => String(id) !== source && (kind !== "requisition" || storeKind === "department" && department_id === departmentId)).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>}
        {receipt && <><label>Supplier<select required className={field} value={supplier} onChange={(event) => setSupplier(event.target.value)}><option value="">Choose a supplier</option>{catalog.data?.suppliers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label><label>Supplier invoice<input className={field} name="invoice" required maxLength={128} defaultValue={previous?.invoice_number} /></label></>}
        {costRequired && <label>Currency<input className={field} name="currency" required pattern="[A-Za-z]{3}" maxLength={3} defaultValue={previous?.currency ?? "NGN"} /></label>}
        <label>Reference<input className={field} name="reference" required maxLength={128} defaultValue={previous?.reference} /></label>
        <label>Reason<input className={field} name="reason" required minLength={5} maxLength={2000} defaultValue={previous?.reason} /></label>
      </div>
      {lines.map((line, index) => {
        const update = (change: Partial<DraftLine>) => setLines((rows) => rows.map((row, i) => i === index ? { ...row, ...change } : row));
        return <div key={index} className="grid gap-3 border-b border-gray-200 pb-3 sm:grid-cols-4">
          <label>Batch<select required className={field} value={line.batchId} onChange={(event) => update({ batchId: event.target.value })}><option value="">Choose a batch</option>{options.filter(({ id }) => !lines.some((row, i) => i !== index && row.batchId === String(id))).map((batch) => <option key={batch.id} value={batch.id}>{catalog.data?.drugs.find(({ id }) => id === batch.drug_id)?.name} · {batch.batch_number} · {batch.expires_on}</option>)}</select></label>
          <label>Base units<input required className={field} inputMode="decimal" maxLength={16} pattern={stockQuantityPattern} value={line.quantity} onChange={(event) => update({ quantity: event.target.value })} /></label>
          {costRequired && <label>Cost per base unit<input required className={field} inputMode="decimal" maxLength={16} pattern={stockQuantityPattern} value={line.cost} onChange={(event) => update({ cost: event.target.value })} /></label>}
          {lines.length > 1 && <button type="button" className="self-end px-3 py-2 text-red-700" onClick={() => setLines((rows) => rows.filter((_, i) => i !== index))}>Remove</button>}
        </div>;
      })}
      <button type="button" className={actionButton} disabled={lines.length >= 50} onClick={() => setLines((rows) => [...rows, { batchId: "", quantity: "", cost: "" }])}>Add batch</button>
    </fieldset>
    <button className={actionButton} disabled={command.busy || command.blocked || !catalog.data}>{command.uncertain ? "Retry same submission" : "Save draft"}</button>
  </form>;
}

function StockDecision({ row, action, onSaved }: { row: StockOperation; action: StockAction; onSaved: () => void }) {
  const command = useCommand((input: { reason: string; password: string }, key) => decideStock(row, action, input.reason, input.password, key), onSaved);
  return <form className="space-y-3" onSubmit={(event) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    void command.submit(() => ({ reason: String(data.get("reason")), password: String(data.get("password") ?? "") }));
    const password = event.currentTarget.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  }}>
    <CommandState command={command} reload={() => window.location.reload()} />
    <fieldset disabled={command.locked} className="grid gap-3 sm:grid-cols-2">
      <label>Reason<input className={field} name="reason" required minLength={5} maxLength={2000} /></label>
      {action !== "submit" && <label>Your current password<input className={field} name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>}
    </fieldset>
    <button className={actionButton} disabled={command.busy || command.blocked}>{command.uncertain ? "Retry same submission" : { submit: "Submit for review", approve: "Approve and post", reject: "Reject", cancel: "Cancel document" }[action]}</button>
  </form>;
}

type StockDocumentProps = { title: string; fixedKind?: StockKind; postedOnly?: boolean; readOnly?: boolean };

export function StockDocuments(props: StockDocumentProps) {
  return <DocumentList key={JSON.stringify([props.fixedKind, props.postedOnly, props.readOnly])} {...props} />;
}

function DocumentList({ title, fixedKind, postedOnly = false, readOnly = false }: StockDocumentProps) {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const view = permissions.includes("stock.view");
  const [kind, setKind] = useState<StockKind>(fixedKind ?? "transfer");
  const [selection, setSelection] = useState<{ row?: StockOperation; action: StockAction | "edit" } | null>(null);
  const [notice, setNotice] = useState("");
  const canPrepare = (value: StockKind) => permissions.includes(value === "requisition" ? "stock.requisitions.create" : "stock.prepare");
  const query = new URLSearchParams(fixedKind ? { kind: fixedKind } : {});
  if (postedOnly) query.set("status", "posted");
  const operations = usePatientLoad("pharmacy-operations-" + query, (signal) => pharmacyRows<StockOperation>("/stock/operations?" + query, signal), view);
  const stores = usePatientLoad("pharmacy-document-stores", (signal) => pharmacyRows<StockStore>("/stock/my-stores", signal), view && selection?.action === "edit");
  const saved = () => { setSelection(null); setNotice("Document saved."); operations.reload(); };
  const row = selection?.row;
  const canChange = !postedOnly && !readOnly;
  const [detailsId, setDetailsId] = useState<number>();
  const details = operations.data?.find(({ id }) => id === detailsId);
  const status = <><PharmacyLoad {...operations} />{notice && <p role="status">{notice}</p>}</>;

  return <PharmacyCard title={title}>
    {!view ? <p role="alert">Your account needs stock access.</p> : <>
      {status}
      {canChange && !selection && permissions.includes("stock.catalog.view") && <div className="flex flex-wrap gap-3">
        {!fixedKind && <select className={field + " max-w-xs"} aria-label="Document type" value={kind} onChange={(event) => setKind(event.target.value as StockKind)}>{Object.entries(kinds).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>}
        {canPrepare(kind) && <button type="button" className={actionButton} onClick={() => { setNotice(""); setSelection({ action: "edit" }); }}>New draft</button>}
      </div>}
      {canChange && selection && <div className="space-y-3 rounded-lg border border-gray-200 p-4">
        {row && <div className="space-y-1"><strong>{row.reference}</strong><p>{row.kind === "receipt" && row.invoice_number ? "Supplier invoice " + row.invoice_number + " · " : ""}{row.reason}</p>
          <ul>{row.items.map((item) => <li key={item.batch_id}>Batch {item.batch_id} · {item.quantity} base units{item.unit_cost != null ? " · " + (row.currency ?? "") + " " + item.unit_cost + " per unit" : ""}</li>)}</ul></div>}
        {selection.action === "edit" ? <><PharmacyLoad {...stores} />{stores.data && <StockDraftForm key={row?.id ?? kind} kind={row?.kind ?? kind} stores={stores.data} previous={row} onSaved={saved} />}</>
          : row && <StockDecision key={row.id + ":" + selection.action} row={row} action={selection.action} onSaved={saved} />}
        <button type="button" className="text-[#573FD1] underline" onClick={() => setSelection(null)}>Back to documents</button>
      </div>}
      {!canChange && details && <div className="space-y-2 rounded-lg border p-4">
        <h2 className="font-semibold">{details.reference}</h2>
        {details.invoice_number && <p>Supplier invoice {details.invoice_number}</p>}
        <p>{details.reason}</p>
        <ul>{details.items.map((item) => <li key={item.batch_id}>Batch {item.batch_id} · {item.quantity} base units{item.unit_cost != null ? " · " + (details.currency ?? "") + " " + item.unit_cost + " per unit" : ""}</li>)}</ul>
        <button type="button" className="text-[#573FD1] underline" onClick={() => setDetailsId(undefined)}>Close details</button>
      </div>}
      {operations.data && <PharmacyTable columns={["Reference", "Type", "Status", "Items", "Action"]}>
        {operations.data.length ? operations.data.map((operation) => {
          const own = operation.prepared_by === user?.id;
          const actions: (StockAction | "edit")[] = [];
          if (canChange && own && canPrepare(operation.kind)) {
            if (operation.status === "draft") { if (permissions.includes("stock.catalog.view")) actions.push("edit"); actions.push("submit"); }
            if (operation.status === "draft" || operation.status === "submitted") actions.push("cancel");
          }
          if (canChange && !own && operation.status === "submitted" && permissions.includes("stock.approve") &&
            (operation.kind !== "requisition" || permissions.includes("stock.requisitions.approve"))) actions.push("approve", "reject");
          return <tr key={operation.id}>
            {[operation.reference, kinds[operation.kind], operation.status, operation.items.length].map((value, index) => <td key={index} className={tableCell}>{value}</td>)}
            <td className={tableCell}>{!canChange && <button type="button" className="text-[#573FD1] underline" onClick={() => setDetailsId(operation.id)}>View details</button>}{actions.map((action) => <button disabled={!!selection} type="button" className="mr-3 capitalize text-[#573FD1] underline disabled:opacity-50" key={action} onClick={() => setSelection({ row: operation, action })}>{action}</button>)}</td>
          </tr>;
        }) : null}
      </PharmacyTable>}
    </>}
  </PharmacyCard>;
}
