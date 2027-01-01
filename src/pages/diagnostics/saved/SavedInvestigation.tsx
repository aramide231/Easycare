import { useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { downloadResultAttachment, changeInvestigationItem, investigationOrder, investigationOrderHistory, investigationResult,
  investigationResultHistory, investigationResults, saveInvestigationResult,
  type Attachment, type InvestigationItem, type InvestigationOrder, type InvestigationResult, type ItemAction,
  type ResultAction, type ResultField, type ResultInput, type ResultValue } from "@/api/investigations";
import { uploadFile } from "@/api/files";
import { patientId } from "@/api/patients";
import { getVisit, hospitalTime, type Visit } from "@/api/visits";
import { createSessionObjectUrl, revokeSessionObjectUrl } from "@/lib/sessionScope";
import { CommandState, CommandSubmit, LoadState, Pager, Reason, control, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import DocumentExport from "@/components/exports/DocumentExport";
import { activeVisit, canViewInvestigations, card, diagnosticLink, diagnosticsModule, handledDepartment } from "./diagnosticWorkspace";

function ItemCommand({ visit, order, item, action, onSaved }: {
  visit: Visit; order: InvestigationOrder; item: InvestigationItem; action: ItemAction; onSaved: () => void;
}) {
  const [reason, setReason] = useState("");
  const [specimen, setSpecimen] = useState("");
  const command = useCommand((body: { reason: string; specimen: string }, key) =>
    changeInvestigationItem(visit, order, item, action, body.reason, body.specimen, key), onSaved);
  return <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void command.submit(() => ({ reason, specimen })); }}>
    <CommandState command={command} reload={onSaved} />
    <fieldset disabled={command.locked} className="space-y-3">
      {action === "collect" && <label className="block text-sm">Specimen reference<input className={control} required maxLength={191} value={specimen} onChange={(event) => setSpecimen(event.target.value)} /></label>}
      <Reason value={reason} onChange={setReason} />
    </fieldset>
    <CommandSubmit command={command} label={({ collect: "Record collection", process: "Start processing", cancel: "Cancel requested test" })[action]} />
  </form>;
}

function FieldInput({ field, name, value, onChange }: { field: ResultField; name: string; value: ResultValue; onChange: (value: ResultValue) => void }) {
  return <label className="block min-w-0 text-sm">
    {field.label ?? name}{field.unit ? " (" + field.unit + ")" : ""}{field.required ? " · Required to submit" : ""}
    {field.type === "select" || field.type === "boolean" ?
      <select className={control} value={String(value ?? "")} onChange={(event) => onChange(event.target.value === "" ? null : field.type === "boolean" ? event.target.value === "true" : event.target.value)}>
        <option value="">Not recorded</option>
        {field.type === "boolean" ? <><option value="true">Yes</option><option value="false">No</option></> :
          field.options?.map((option) => <option key={option}>{option}</option>)}
      </select> : field.type === "text" ?
      <textarea className={control} maxLength={field.max_length ?? 5000} value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} /> :
      <input className={control} value={String(value ?? "")} type={field.type === "date" ? "date" : "number"} step={field.type === "integer" ? 1 : "any"}
        onChange={(event) => onChange(event.target.value || null)} />}
    {field.reference_ranges?.map((range, index) => <span className="mt-1 block text-xs text-gray-600" key={index}>
      {[range.label, range.population, range.text, range.lower !== undefined ? "Lower " + range.lower : "", range.upper !== undefined ? "Upper " + range.upper : ""].filter(Boolean).join(" · ")}
    </span>)}
  </label>;
}

function ResultAttachmentUpload({ add, disabled }: { add: (attachment: Attachment) => void; disabled: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [revision, setRevision] = useState(0);
  const command = useCommand((chosen: File, key) => uploadFile(chosen, key), ({ data }) => {
    add({ file_id: data.id, original_name: data.original_name, scan_status: data.scan_status });
    setFile(null);
    setRevision((value) => value + 1);
  });
  return <div className="space-y-2">
    <CommandState command={command} reload={() => window.location.reload()} />
    <label className="block text-sm">Private attachment<input key={revision} className={control} type="file" accept="application/pdf,image/jpeg,image/png"
      disabled={disabled || command.locked} onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
    <button type="button" className={secondary} disabled={disabled || !file || command.busy || command.blocked}
      onClick={() => { if (file) void command.submit(() => file); }}>{command.uncertain ? "Retry upload" : "Upload attachment"}</button>
  </div>;
}

const resultLabels: Record<ResultAction, string> = {
  store: "Start result draft", update: "Save draft changes", submit: "Submit for verification",
  verify: "Verify result", release: "Release result", amend: "Start correction draft", void: "Withdraw result",
};

function ResultCommand({ visit, order, item, result, action, onSaved, onReload }: {
  visit: Visit; order: InvestigationOrder; item: InvestigationItem; result?: InvestigationResult;
  action: ResultAction; onSaved: (saved: InvestigationResult) => void; onReload: () => void;
}) {
  const { user } = useAuth();
  const [reason, setReason] = useState("");
  const [password, setPassword] = useState("");
  const [fields, setFields] = useState<Record<string, ResultValue>>({ ...result?.fields });
  const [comment, setComment] = useState(result?.comment ?? "");
  const [attachments, setAttachments] = useState(action === "update" ? result?.attachments ?? [] : []);
  const editing = action === "update" || action === "amend";
  const signing = action === "verify" || action === "release";
  const canUpload = user?.permissions?.includes("files.upload") && user.permissions.includes("files.view_own");
  const command = useCommand((body: ResultInput, key) => saveInvestigationResult(visit, order, item, result, action, user!.id!, body, key), onSaved);
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    void command.submit(() => ({
      reason: reason.trim(), ...(signing && { current_password: password }),
      ...(editing || action === "store" ? { fields: Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, typeof value === "string" ? value.trim() || null : value])),
        comment: comment.trim() || null, attachment_ids: attachments.map(({ file_id }) => file_id) } : {}),
    }));
    setPassword("");
  }}>
    <CommandState command={command} reload={onReload} />
    <fieldset disabled={command.locked} className="space-y-4">
      {editing && result && <>
        <div className="grid gap-4 sm:grid-cols-2">{result.definition.field_order.map((name) => <FieldInput key={name} name={name} field={result.definition.fields[name]}
          value={fields[name] ?? null} onChange={(value) => setFields({ ...fields, [name]: value })} />)}</div>
        <label className="block text-sm">Comment<textarea className={control} maxLength={20000} value={comment} onChange={(event) => setComment(event.target.value)} /></label>
        {attachments.map((file) => <div className="flex items-center gap-3 text-sm" key={file.file_id}>
          <span>{file.original_name} · {file.scan_status.replace(/_/g, " ")}</span>
          <button type="button" className="text-red-700 underline" onClick={() => setAttachments(attachments.filter(({ file_id }) => file_id !== file.file_id))}>Remove</button>
        </div>)}
        {canUpload && attachments.length < 10 && <ResultAttachmentUpload disabled={command.locked} add={(file) => setAttachments((old) => [...old, file])} />}
      </>}
      <Reason value={reason} onChange={setReason} />
      {signing && <label className="block text-sm">Your current password<input className={control} type="password" autoComplete="current-password"
        required maxLength={1024} value={password} onChange={(event) => setPassword(event.target.value)} /></label>}
    </fieldset>
    <CommandSubmit command={command} label={resultLabels[action]} />
  </form>;
}

function Revisions({ order, item, result }: { order: InvestigationOrder; item: InvestigationItem; result?: InvestigationResult }) {
  const [page, setPage] = useState(1);
  const history = useLoad("investigation-history-" + [order.id, item.id, result?.id, page].join(":"), (signal) => result
    ? investigationResultHistory(item.id, result.id, page, signal) : investigationOrderHistory(order.id, page, signal));
  return <div className="space-y-3"><LoadState {...history} />{history.data && <>
    {history.data.data.map((row) => <p key={row.id} className="text-sm">Version {row.version} · {row.operation} · {hospitalTime(row.recorded_at)} · Staff #{row.actor_id}{row.reason ? " · " + row.reason : ""}</p>)}
    <Pager meta={history.data.meta} onPage={setPage} />
  </>}</div>;
}

function ResultSummary({ result }: { result: InvestigationResult }) {
  const [error, setError] = useState("");
  async function download(file: Attachment) {
    setError("");
    try {
      const blob = await downloadResultAttachment(result.item_id, result.id, file.file_id);
      const url = createSessionObjectUrl(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.original_name;
      link.click();
      window.setTimeout(() => revokeSessionObjectUrl(url), 1000);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to download this attachment."); }
  }
  return <div className="space-y-3 rounded-lg border border-gray-200 p-4">
    <h3 className="font-semibold">{result.definition.title} · {result.status} · Result version {result.sequence}</h3>
    {result.status === "released" && !result.superseded_by && <DocumentExport input={{ kind: "result", format: "html", source_id: result.id }} />}
    <p className="text-sm">Author #{result.author_id}{result.verified_by ? " · Verified by staff #" + result.verified_by : ""}</p>
    <dl className="grid gap-3 sm:grid-cols-2">{result.definition.field_order.map((name) => {
      const value = result.fields[name];
      const field = result.definition.fields[name];
      return <div key={name}><dt className="text-sm text-gray-600">{field.label ?? name}{field.unit ? " (" + field.unit + ")" : ""}</dt>
        <dd className="whitespace-pre-wrap break-words">{typeof value === "boolean" ? value ? "Yes" : "No" : value ?? "Not recorded"}</dd>
        {field.reference_ranges?.map((range, index) => <p className="text-xs text-gray-600" key={index}>{[range.label, range.population, range.text, range.lower !== undefined ? "Lower " + range.lower : "", range.upper !== undefined ? "Upper " + range.upper : ""].filter(Boolean).join(" · ")}</p>)}
      </div>;
    })}</dl>
    {result.comment && <p className="whitespace-pre-wrap break-words">{result.comment}</p>}
    {result.attachments.map((file) => <div key={file.file_id} className="text-sm">
      <button type="button" className={diagnosticLink + " disabled:opacity-50"} disabled={!["clean", "not_scanned"].includes(file.scan_status)} onClick={() => void download(file)}>{file.original_name}</button> · {file.scan_status.replace(/_/g, " ")}
    </div>)}
    {error && <p role="alert">{error}</p>}
  </div>;
}

function ItemWorkspace({ order, item, visit, reload, initialResult }: {
  order: InvestigationOrder; item: InvestigationItem; visit: Visit; reload: (savedId?: number) => void; initialResult: number | null;
}) {
  const { user } = useAuth();
  const has = (permission: string) => !!user?.permissions?.includes(permission);
  const diagnosticsRole = !!user?.roles?.includes("diagnostics-and-radiologist");
  // The server applies the same rule: each department works only on its own tests.
  const diagnostics = diagnosticsRole && handledDepartment(user?.department) === item.department;
  const [itemAction, setItemAction] = useState<ItemAction>();
  const [resultAction, setResultAction] = useState<ResultAction>();
  const [section, setSection] = useState<"order" | "result">();
  const [page, setPage] = useState(1);
  const [resultId, setResultId] = useState(initialResult);
  const showResults = has("investigations.results.view");
  const list = useLoad("item-results-" + item.id + ":" + page, (signal) => investigationResults({ page, current: 0 }, signal, item.id), showResults);
  const selected = useLoad("selected-result-" + item.id + ":" + resultId, (signal) => investigationResult(order, item, resultId!, signal), showResults && !!resultId);
  const result = selected.data ?? undefined;
  const own = result?.author_id === user?.id;
  const enter = diagnostics && showResults && has("investigations.results.enter");
  const canEdit = enter && own && (!result?.previous_result_id || has("investigations.results.amend"));
  const active = activeVisit(visit);
  const working = list.data?.data.some((row) => ["draft", "submitted", "verified"].includes(row.status));
  const itemActions: ItemAction[] = [];
  if (active && diagnostics && item.department === "laboratory" && item.status === "requested" && has("investigations.collect")) itemActions.push("collect");
  if (active && diagnostics && item.status === (item.department === "laboratory" ? "collected" : "requested") && has("investigations.process")) itemActions.push("process");
  if (active && ["requested", "collected"].includes(item.status) && (diagnostics && has("investigations.cancel") ||
    order.ordered_by === user?.id && user.roles?.includes("doctor") && has("investigations.request"))) itemActions.push("cancel");
  const actions: ResultAction[] = [];
  if (active && showResults && diagnostics) {
    if (enter && item.status === "processing" && list.data && !working) actions.push("store");
    if (result?.status === "draft" && canEdit) actions.push("update", "submit");
    if (result && ["draft", "submitted", "verified"].includes(result.status) && canEdit) actions.push("void");
    if (result?.status === "submitted" && !own && has("investigations.results.verify")) actions.push("verify");
    if (result?.status === "verified" && result.verified_by === user?.id && has("investigations.results.release")) actions.push("release");
    if (result?.status === "released" && !result.superseded_by && !working && enter && has("investigations.results.amend")) actions.push("amend");
  }

  return <>
    <div className={card}>
      <h1 className="text-lg font-bold text-gray-800">{item.test_snapshot.name}</h1>
      <p>{order.patient.first_name} {order.patient.last_name} · {order.patient.mrn}</p>
      <p className="text-sm">{item.department} · {item.priority} · {item.status} · Approved form v{item.test_snapshot.schema_version}</p>
      <Link className={diagnosticLink} to={"/visits/" + visit.id + "/investigations"}>Visit requests</Link>
      <p className="text-sm">Request #{order.id} · {hospitalTime(order.requested_at)}</p>
      <p className="whitespace-pre-wrap">{order.reason}</p>
      {order.clinical_context && <p className="whitespace-pre-wrap">{order.clinical_context}</p>}
      {item.specimen_ref && <p>Specimen: {item.specimen_ref}</p>}
      {!active && <p role="status">This visit is read-only.</p>}
      {active && diagnosticsRole && !diagnostics && <p role="status">{handledDepartment(user?.department)
        ? "This test belongs to another department, so you can only view it."
        : "Your account has no laboratory or imaging department, so you can only view this test. Ask an administrator to set it."}</p>}
      <div className="flex flex-wrap gap-2">{itemActions.map((action) => <button type="button" key={action} className={secondary} onClick={() => setItemAction(action)}>
        {({ collect: "Collect specimen", process: "Process test", cancel: "Cancel test" })[action]}
      </button>)}{has("investigations.review") && <button type="button" className={secondary} onClick={() => setSection(section === "order" ? undefined : "order")}>Request history</button>}</div>
      {itemAction && itemActions.includes(itemAction) && <ItemCommand key={itemAction} visit={visit} order={order} item={item} action={itemAction} onSaved={() => reload()} />}
      {section === "order" && <Revisions item={item} order={order} />}
    </div>
    {showResults && <div className={card}>
      <h2 className="font-semibold">Result Versions</h2>
      <LoadState {...list} /><LoadState {...selected} />
      {list.data && <>
        {!list.data.data.length && <p>No visible results for this test.</p>}
        <div className="flex flex-wrap gap-2">{list.data.data.filter((row) => row.item_id === item.id).map((row) => <button type="button" className={secondary} key={row.id} onClick={() => { setResultAction(undefined); setSection(undefined); setResultId(row.id); }}>Version {row.sequence} · {row.status}</button>)}</div>
        <Pager meta={list.data.meta} onPage={setPage} />
      </>}
      {result && <ResultSummary result={result} />}
      <div className="flex flex-wrap gap-2">{actions.map((action) => <button type="button" key={action} className={secondary} onClick={() => setResultAction(action)}>{resultLabels[action]}</button>)}
        {result && has("investigations.results.review") && <button type="button" className={secondary} onClick={() => setSection(section === "result" ? undefined : "result")}>Result history</button>}
      </div>
      {resultAction && actions.includes(resultAction) && <ResultCommand key={resultAction + ":" + result?.id} visit={visit} order={order} item={item}
        result={resultAction === "store" ? undefined : result} action={resultAction} onReload={() => reload()} onSaved={(row) => reload(row.id)} />}
      {section === "result" && result && <Revisions key={result.id} item={item} order={order} result={result} />}
    </div>}
  </>;
}

export default function SavedInvestigation({ legacy = false }: { legacy?: boolean }) {
  const { user } = useAuth();
  const params = useParams();
  const module = diagnosticsModule(useLocation().pathname);
  const [search, setSearch] = useSearchParams();
  const orderId = patientId(legacy ? search.get("order") : params.orderId);
  const itemId = patientId(legacy ? params.id : params.itemId);
  const canView = canViewInvestigations(user?.permissions);
  const order = useLoad("investigation-order-" + orderId, (signal) => investigationOrder(orderId!, signal), !!orderId && !!itemId && canView);
  const item = order.data?.items.find(({ id, encounter_id }) => id === itemId && encounter_id === order.data?.encounter_id);
  const visit = useLoad("investigation-visit-" + order.data?.encounter_id, (signal) => getVisit(order.data!.encounter_id, signal), !!item);
  const resultId = patientId(search.get("result"));
  const queuePath = module ? `/${module}/visitation-logs${item ? "?department=" + item.department : ""}` : "/investigations";
  const refresh = (savedId?: number) => { if (savedId) setSearch({ ...(legacy && orderId ? { order: String(orderId) } : {}), result: String(savedId) }, { replace: true }); order.reload(); visit.reload(); };
  if (!canView) return <p role="alert">Your account needs investigation access.</p>;
  if (!orderId || !itemId) return <section className={card}><p>Choose a saved test from the work queue.</p><Link className={diagnosticLink} to={queuePath}>Open work queue</Link></section>;
  return <div className="space-y-5"><Link className={diagnosticLink} to={queuePath}>Investigation work queue</Link><LoadState {...order} /><LoadState {...visit} />
    {order.data && !item && <p role="alert">This test is unavailable.</p>}
    {order.data && item && visit.data?.data.patient_id === order.data.patient_id &&
      <ItemWorkspace key={orderId + ":" + itemId + ":" + resultId} order={order.data} item={item} visit={visit.data.data} initialResult={resultId} reload={refresh} />}
  </div>;
}
