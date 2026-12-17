import { useState } from "react";
import { Link } from "react-router-dom";
import { financialCatalog, servicePrices, tariffRows, type LedgerRecord } from "@/api/financial";
import { LoadState, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { amount, displayStatus, FinancialPager, nested, panel, RecordTable, text, unitPrice, when } from "./FinancialRecords";
import ServiceCatalogForm from "./ServiceCatalogForm";
import HmoCatalogCommand from "./HmoCatalogCommand";

type Kind = Parameters<typeof financialCatalog>[0];
const titles: Record<Kind, string> = {
  services: "Service catalog", providers: "HMO providers", plans: "Insurance plans", imports: "Tariff imports", remittances: "Remittances",
};

function CatalogDetails({ kind, id, canPublish }: { kind: "services" | "imports"; id: number; canPublish: boolean }) {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [published, setPublished] = useState(false);
  const detail = useLoad(`catalog-detail:${kind}:${id}:${page}`, (signal) =>
    kind === "services" ? servicePrices(id, page, signal) : tariffRows(id, page, signal));
  const reload = () => { setEditing(false); setPage(1); detail.reload(); };
  const latest = page === 1 && detail.data ? detail.data.data.length ? detail.data.data[0].version : 0 : null;
  const priceVersion = typeof latest === "number" && Number.isSafeInteger(latest) && latest >= 0 ? latest : null;

  return <div className="space-y-3 rounded-lg border p-4">
    <h2 className="font-semibold">{kind === "services" ? "Price history" : "Tariff rows"} · #{id}</h2>
    <LoadState {...detail} />
    {published && <p role="status">Price published.</p>}
    {canPublish && !editing && <button type="button" className={secondary} onClick={() => {
      setPage(1); setPublished(false); setEditing(true); detail.reload();
    }}>Publish a price</button>}
    {canPublish && editing && priceVersion !== null &&
      <ServiceCatalogForm price={{ service: id, version: priceVersion }} onSaved={() => { setPublished(true); reload(); }}
        onReload={reload} onCancel={() => setEditing(false)} />}
    {detail.data && <>
      <RecordTable rows={detail.data.data} columns={kind === "services" ? [
        { label: "Version", cell: (row) => text(row.version) },
        { label: "Price ID", cell: (row) => row.id },
        { label: "Unit price", cell: (row) => unitPrice(row.amount_micros) },
        { label: "Effective", cell: (row) => when(row.effective_at) },
      ] : [
        { label: "Tariff row ID", cell: (row) => row.id },
        { label: "Subject", cell: (row) => text(row.subject_key) },
        { label: "Tariff", cell: (row) => amount(row.amount) },
        { label: "Preapproval", cell: (row) => row.preauth_required ? "Required" : "Optional" },
      ]} />
      {!editing && <FinancialPager data={detail.data} onPage={setPage} />}
    </>}
  </div>;
}

export default function SavedFinancialCatalog({ initialKind, manageServices = false }: { initialKind: Kind; manageServices?: boolean }) {
  const { user } = useAuth();
  const [kind, setKind] = useState(initialKind);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number>();
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState(false);
  const [workflow, setWorkflow] = useState<{ record?: LedgerRecord }>();
  const [notice, setNotice] = useState("");
  const permissions = user?.permissions ?? [];
  const hmoCatalog = permissions.includes("hmo.catalog.view");
  const hmoView = permissions.includes("hmo.view");
  const canView = kind === "services" ? permissions.includes("billing.catalog.view") : kind === "remittances" ? hmoView : hmoCatalog;
  const canManage = manageServices && kind === "services" && canView && permissions.includes("billing.catalog.manage");
  const identity = kind === "providers" || kind === "plans";
  const workflowKind = kind === "services" ? null : kind;
  const canCreateWorkflow = workflowKind && canView &&
    permissions.includes(identity ? "hmo.catalog.manage" : workflowKind === "imports" ? "hmo.tariffs.import" : "hmo.settlements.record");
  const canReview = !identity && workflowKind && canView &&
    permissions.includes(workflowKind === "imports" ? "hmo.tariffs.publish" : "hmo.settlements.approve");
  const rows = useLoad(`financial-catalog:${kind}:${page}`, (signal) => financialCatalog(kind, page, signal), canView);
  const types: Kind[] = initialKind === "services" ? ["services"] :
    [...(hmoCatalog ? ["providers", "plans", "imports"] as const : []), ...(hmoView ? ["remittances"] as const : [])];

  return <section className={panel}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold">{manageServices ? "Setup Services" : titles[kind]}</h1>
      {initialKind !== "services" && <Link className={secondary} to="/hmo/ins-registration-logs">Find patient insurance intake</Link>}
    </div>
    {types.length > 1 && <nav className="flex flex-wrap gap-2" aria-label="Insurance catalog">
      {types.map((next) => <button type="button" key={next} aria-pressed={kind === next} className={secondary}
        disabled={!!workflow} onClick={() => { setKind(next); setPage(1); setSelected(undefined); setNotice(""); }}>{titles[next]}</button>)}
    </nav>}
    {!canView ? <p role="alert">Your account needs access to this catalog.</p> : <LoadState {...rows} />}
    {created && <p role="status">Service added. Open its price history to publish a price.</p>}
    {canManage && !creating && <button type="button" className={secondary} onClick={() => {
      setSelected(undefined); setCreated(false); setCreating(true);
    }}>Add service</button>}
    {canManage && creating && <ServiceCatalogForm onSaved={() => {
      setCreating(false); setCreated(true); setPage(1); rows.reload();
    }} onReload={() => { setCreating(false); rows.reload(); }} onCancel={() => setCreating(false)} />}
    {notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
    {canCreateWorkflow && !workflow && <button type="button" className={secondary} onClick={() => {
      setWorkflow({}); setSelected(undefined); setNotice("");
    }}>{kind === "providers" ? "Add provider" : kind === "plans" ? "Add plan" : workflowKind === "imports" ? "Import tariff" : "Record remittance"}</button>}
    {workflowKind && workflow && <HmoCatalogCommand kind={workflowKind} record={workflow.record}
      onClose={() => setWorkflow(undefined)} onReload={() => { setWorkflow(undefined); rows.reload(); }}
      onSaved={() => { setWorkflow(undefined); setPage(1); rows.reload(); setNotice("The hospital server confirmed the saved record."); }} />}
    {rows.data && !workflow && <>
      <RecordTable rows={rows.data.data} columns={[
        { label: "ID", cell: (row) => row.id },
        ...(kind === "imports" ? [
          { label: "File", cell: (row: Record<string, unknown>) => text(row.filename) },
          { label: "Plan", cell: (row: Record<string, unknown>) => text(row.plan_id) },
          { label: "Published version", cell: (row: Record<string, unknown>) => text(nested(row.review, "published_version")) },
          { label: "Status", cell: (row: Record<string, unknown>) => displayStatus(row.status) },
        ] : kind === "remittances" ? [
          { label: "Reference", cell: (row: Record<string, unknown>) => text(row.reference) },
          { label: "Amount", cell: (row: Record<string, unknown>) => amount(row.amount) },
          { label: "Available", cell: (row: Record<string, unknown>) => amount(row.available) },
          { label: "Version", cell: (row: Record<string, unknown>) => text(row.version) },
          { label: "Status", cell: (row: Record<string, unknown>) => displayStatus(row.status) },
        ] : [
          { label: "Code", cell: (row: Record<string, unknown>) => text(row.code) },
          { label: "Name", cell: (row: Record<string, unknown>) => text(row.name) },
          { label: "Status", cell: (row: Record<string, unknown>) => row.is_active ? "Active" : "Inactive" },
        ]),
        ...((!identity || canCreateWorkflow) ? [{ label: "Actions", cell: (row: LedgerRecord) =>
          <div className="flex gap-3">{!identity && kind !== "remittances" && <button type="button" disabled={creating} className="text-[#573FD1] underline disabled:opacity-50" onClick={() => setSelected(row.id)}>
            {kind === "services" ? "View prices" : "View tariff rows"}
          </button>}{(identity && canCreateWorkflow || canReview && row.status === "pending" && Number(row.actor_id) !== user?.id) &&
            <button type="button" className={secondary} onClick={() => {
              setWorkflow({ record: row }); setSelected(undefined); setNotice("");
            }}>{identity ? "Edit" : "Review"}</button>}</div> }] : []),
      ]} />
      <FinancialPager data={rows.data} onPage={(next) => { setPage(next); setSelected(undefined); }} />
    </>}
    {selected && (kind === "services" || kind === "imports") && <CatalogDetails key={kind + selected} kind={kind} id={selected} canPublish={canManage} />}
  </section>;
}
