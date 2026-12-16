import { useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { patientId } from "@/api/patients";
import { getVisit, hospitalTime, type Visit } from "@/api/visits";
import { investigationCatalog, investigationOrders, investigationQueue, investigationResults, requestInvestigation,
  type InvestigationTest, type RequestedTest } from "@/api/investigations";
import { CommandState, CommandSubmit, LoadState, Pager, control, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { activeVisit, canViewInvestigations, card, departmentFilter, diagnosticItemPath, diagnosticLink, diagnosticsModule } from "./diagnosticWorkspace";

const cell = "whitespace-nowrap border-b border-gray-200 px-4 py-3";
const statuses = ["requested", "collected", "processing", "completed", "cancelled"];
const resultStatuses = ["draft", "submitted", "verified", "released", "voided"];

export function InvestigationsReport() {
  const { user } = useAuth();
  const [showResults, setShowResults] = useState(false);
  const canReadResults = user?.permissions?.includes("investigations.results.view");
  const mode = canReadResults && showResults ? "results" : "orders";
  return <section className="space-y-4">
    <h1 className="text-xl font-semibold">Investigations Logs</h1>
    {canReadResults && <div className="flex gap-2">
      <button type="button" className={secondary} aria-pressed={mode === "orders"} onClick={() => setShowResults(false)}>Requests</button>
      <button type="button" className={secondary} aria-pressed={mode === "results"} onClick={() => setShowResults(true)}>Results</button>
    </div>}
    <SavedDiagnosticsList key={mode} mode={mode} />
  </section>;
}

export function SavedDiagnosticsList({ mode }: { mode: "queue" | "orders" | "results" | "catalog" }) {
  const { user } = useAuth();
  const module = diagnosticsModule(useLocation().pathname);
  const itemLink = (order: number, item: number, result?: number) => diagnosticItemPath(module, order, item, result);
  const grants = user?.permissions ?? [];
  const catalog = mode === "catalog";
  const results = mode === "results";
  const canView = catalog ? grants.includes("investigations.catalog.view") : canViewInvestigations(grants) && (!results || grants.includes("investigations.results.view"));
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [params, setParams] = useSearchParams();
  const department = departmentFilter(params.get("department"));
  const [query, setQuery] = useState("");
  const rows = useLoad("diagnostics-list-" + [mode, page, status, department, query].join(":"), async (signal) => {
    const filters = { page, status, department };
    if (mode === "catalog") {
      const response = await investigationCatalog(page, signal, false, query.trim(), department);
      return { meta: response.meta, rows: response.data.map((test) => ({ id: test.id, label: test.name,
        detail: test.department, status: test.is_active && test.service.is_active ? "Active" : "Inactive", info: "Form v" + test.version })) };
    }
    if (mode === "results") {
      const response = await investigationResults({ page, status }, signal);
      return { meta: response.meta, rows: response.data.map((result) => ({ id: result.id, label: result.definition.title, detail: "Visit #" + result.encounter_id,
        status: result.status, info: "Version " + result.sequence, path: itemLink(result.order_id, result.item_id, result.id) })) };
    }
    if (mode === "orders") {
      const response = await investigationOrders(filters, signal);
      return { meta: response.meta, rows: response.data.map((order) => ({ id: order.id,
        label: order.patient.first_name + " " + order.patient.last_name, detail: order.patient.mrn,
        status: order.status, info: hospitalTime(order.requested_at), items: order.items.filter((item) =>
          (!department || item.department === department) && (!status || item.status === status)) })) };
    }
    const response = await investigationQueue(filters, signal);
    return { meta: response.meta, rows: response.data.map((item) => ({ id: item.id, label: item.test_snapshot.name, detail: item.patient.mrn + " · " + item.patient.first_name + " " + item.patient.last_name,
      status: item.status, info: item.priority, path: itemLink(item.order_id, item.id) })) };
  }, canView);
  const title = { queue: "Investigation Work Queue", orders: "Request Logs", results: "Investigation Results", catalog: "Investigations List" }[mode];
  return <section className={card}>
    <h1 className="text-lg font-bold text-gray-800 sm:text-xl">{title}</h1>
    {!canView ? <p role="alert">Your account needs access to these records.</p> : <>
      <div className="flex flex-wrap gap-3">
        {catalog ? <label className="text-sm">Search tests<input className={control} maxLength={100} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} /></label> :
          <label className="text-sm">Status<select className={control} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            <option value="">{mode === "queue" ? "Pending" : "All current"}</option>{(results ? resultStatuses : statuses).map((value) => <option key={value}>{value}</option>)}
          </select></label>}
        {!results && <label className="text-sm">Department<select className={control} value={department} onChange={(event) => {
          const next = new URLSearchParams(params);
          if (event.target.value) next.set("department", event.target.value);
          else next.delete("department");
          setParams(next, { replace: true });
          setPage(1);
        }}>
          <option value="">All departments</option><option value="laboratory">Laboratory</option><option value="radiology">Radiology</option>
        </select></label>}
      </div>
      <LoadState {...rows} />
      {rows.data && <>
        {!rows.data.rows.length ? <p>No saved records.</p> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b text-xs uppercase text-gray-600"><tr>{["Record", "Details", "Status", "Information", "Action"].map((label) => <th key={label} className={cell}>{label}</th>)}</tr></thead>
          <tbody>{rows.data.rows.map((row) => <tr key={row.id} className="hover:bg-gray-50">
            <td className={cell}>{row.label}</td><td className={cell}>{row.detail}</td><td className={cell}>{row.status}</td><td className={cell}>{row.info}</td>
            <td className={cell}>{"path" in row && row.path ? <Link className={diagnosticLink} to={row.path}>Open</Link> : "items" in row && row.items?.map((item) =>
              <Link className={diagnosticLink + " block"} key={item.id} to={itemLink(item.order_id, item.id)}>{item.test_snapshot.name} · {item.status}</Link>)}</td>
          </tr>)}</tbody></table></div>}
        <Pager meta={rows.data.meta} onPage={setPage} />
      </>}
    </>}
  </section>;
}

function OrderForm({ visit, onSaved }: { visit: Visit; onSaved: () => void }) {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [chosen, setChosen] = useState<InvestigationTest[]>([]);
  const [priority, setPriority] = useState<Record<number, RequestedTest["priority"]>>({});
  const catalog = useLoad("order-catalog-" + page, (signal) => investigationCatalog(page, signal, true));
  const command = useCommand((input: { reason: string; context: string; items: RequestedTest[] }, key) =>
    requestInvestigation(visit, user!.id!, input.items, input.reason, input.context || null, key), () => { setChosen([]); setPriority({}); onSaved(); });
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void command.submit(() => ({ reason: String(form.get("reason")).trim(), context: String(form.get("context")).trim(),
      items: chosen.map((test) => ({ test_id: test.id, schema_id: test.latest_schema.id, test_version: test.version, priority: priority[test.id] ?? "routine" })) }));
  }}>
    <LoadState {...catalog} /><CommandState command={command} reload={() => window.location.reload()} />
    <fieldset disabled={command.locked} className="space-y-4">
      <label className="block text-sm">Approved test<select value="" className={control} onChange={(event) => {
        const test = catalog.data?.data.find(({ id }) => id === patientId(event.target.value));
        if (test && chosen.length < 20 && !chosen.some(({ id }) => id === test.id)) setChosen([...chosen, test]);
      }}><option value="">Add a test</option>{catalog.data?.data.filter((test) => test.is_active && test.service.is_active && !chosen.some(({ id }) => id === test.id)).map((test) =>
        <option key={test.id} value={test.id}>{test.name} · {test.department}</option>)}</select></label>
      {catalog.data && <Pager meta={catalog.data.meta} onPage={setPage} />}
      {chosen.map((test) => <div key={test.id} className="grid items-end gap-3 border-b pb-3 sm:grid-cols-3">
        <p>{test.name}</p><label className="text-sm">Priority<select className={control} value={priority[test.id] ?? "routine"} onChange={(event) =>
          setPriority({ ...priority, [test.id]: event.target.value as RequestedTest["priority"] })}><option value="routine">Routine</option><option value="urgent">Urgent</option></select></label>
        <button type="button" className="text-left text-red-700" onClick={() => setChosen(chosen.filter(({ id }) => id !== test.id))}>Remove</button>
      </div>)}
      <label className="block text-sm">Reason<input name="reason" className={control} required minLength={5} maxLength={2000} /></label>
      <label className="block text-sm">Clinical context<textarea name="context" className={control} maxLength={20000} /></label>
    </fieldset>
    <CommandSubmit command={command} disabled={!command.uncertain && !chosen.length} label="Request tests" />
  </form>;
}

export default function VisitInvestigations() {
  const { user } = useAuth();
  const visitId = patientId(useParams().id);
  const grants = user?.permissions ?? [];
  const canView = canViewInvestigations(grants);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const visit = useLoad("order-visit-" + visitId, (signal) => getVisit(visitId!, signal), !!visitId && canView);
  const orders = useLoad("visit-orders-" + visitId + ":" + page, (signal) => investigationOrders({ encounter_id: visitId!, page }, signal), !!visit.data);
  const row = visit.data?.data;
  const canOrder = row && activeVisit(row) && row.current_assignment?.doctor_id === user?.id && user?.roles?.includes("doctor")
    && grants.includes("investigations.request") && grants.includes("investigations.catalog.view");
  return <section className={card}>
    <h1 className="text-lg font-bold text-gray-800">Visit Investigations</h1>
    {visitId && <Link className={diagnosticLink} to={"/visits/" + visitId}>Back to visit</Link>}
    {!canView || !visitId ? <p role="alert">Choose a visit you can access.</p> : <>
      <LoadState {...visit} /><LoadState {...orders} />
      {row && <p>{row.patient.first_name} {row.patient.last_name} · {row.patient.mrn}</p>}
      {notice && <p role="status">{notice}</p>}
      {canOrder && row ? <OrderForm key={revision + ":" + row.version} visit={row} onSaved={() => { setNotice("Investigation requested."); setPage(1); setRevision((v) => v + 1); orders.reload(); visit.reload(); }} /> :
        row && <p>Only the assigned doctor with request access can order tests on an active visit.</p>}
      {orders.data && <><h2 className="font-semibold">Saved requests</h2>
        {!orders.data.data.length && <p>No saved requests.</p>}
        {orders.data.data.filter((order) => order.encounter_id === visitId && order.patient_id === row?.patient_id).map((order) => <div className="space-y-1 rounded-lg border p-3 text-sm" key={order.id}>
          <p>Request #{order.id} · {order.status} · {hospitalTime(order.requested_at)}</p>
          {order.items.map((item) => <Link key={item.id} className={diagnosticLink + " block"} to={diagnosticItemPath(null, order.id, item.id)}>{item.test_snapshot.name} · {item.status}</Link>)}
        </div>)}<Pager meta={orders.data.meta} onPage={setPage} /></>}
    </>}
  </section>;
}
