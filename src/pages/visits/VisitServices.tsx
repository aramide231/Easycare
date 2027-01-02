import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { patientId } from "@/api/patients";
import { getVisit, hospitalInput, hospitalInstant, hospitalTime, type Visit } from "@/api/visits";
import { canConfirmServices, confirmService, visitServices, type ConfirmServiceInput, type ServiceOption } from "@/api/visitServices";
import { AdminModal } from "@/components/admin/adminUi";
import { patientControl } from "@/components/patient/patientWorkspace";
import { CommandState, CommandSubmit, LoadState, VisitPermission, WorkflowNav, primary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";

const categories: Record<string, string> = { consultation: "Consultations", procedure: "Procedures and dressings", registration: "Registration", other: "Other services" };

function ConfirmForm({ visit, services, onSaved, onReload }: { visit: Visit; services: ServiceOption[]; onSaved: (name: string) => void; onReload: () => void }) {
  const [selected, setSelected] = useState("");
  const [now] = useState(() => hospitalInput(new Date().toISOString()));
  const service = services.find(({ id }) => String(id) === selected);
  const command = useCommand((input: ConfirmServiceInput, key) => confirmService(visit.id, input, key), () => onSaved(service?.name ?? "The service"));
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void command.submit(() => {
      if (!service) throw new Error("Choose the service that was done.");
      const at = String(form.get("occurred_at"));
      // The field has no seconds, so "now" must not land before the visit started or after the server's clock.
      const instant = at === hospitalInput(visit.opened_at) ? visit.opened_at : hospitalInstant(at);
      return { encounter_version: visit.version, service_id: service.id, quantity: String(form.get("quantity")).trim(), occurred_at: instant, current_password: String(form.get("password")) };
    });
    const password = event.currentTarget.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  };
  return <form data-modal-body className="space-y-4 overflow-y-auto p-6" onSubmit={submit}>
    <CommandState command={command} reload={onReload} />
    <fieldset disabled={command.locked} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium sm:col-span-2">Service done *<select className={patientControl} required value={selected} onChange={(event) => setSelected(event.target.value)}>
        <option value="">Choose a service</option>
        {Object.entries(categories).map(([category, label]) => { const rows = services.filter((row) => row.category === category);
          return rows.length > 0 && <optgroup key={category} label={label}>{rows.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</optgroup>; })}
      </select></label>
      <label className="text-sm font-medium">How many *<input className={patientControl} name="quantity" required inputMode="decimal" defaultValue="1" pattern="[0-9]{1,9}(\.[0-9]{1,6})?" maxLength={16} /></label>
      <label className="text-sm font-medium">When it was done (Lagos time) *<input className={patientControl} name="occurred_at" type="datetime-local" required defaultValue={now} min={hospitalInput(visit.opened_at)} max={hospitalInput(visit.closed_at) || undefined} /></label>
      <label className="text-sm font-medium">Your current password *<input className={patientControl} name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
    </fieldset>
    {service && !service.priced && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">This service has no approved price yet. You can still confirm it, but a self-paying patient cannot be charged for it.</p>}
    <p className="text-sm text-slate-600">You are confirming that this was done. Billing uses it to charge the patient, and it cannot be removed afterwards.</p>
    <CommandSubmit command={command} label="Confirm service" disabled={!command.uncertain && !service} />
  </form>;
}

function Workspace({ id }: { id: number }) {
  const { user } = useAuth();
  const allowed = canConfirmServices(user?.permissions);
  const visit = useLoad("services-visit-" + id, (signal) => getVisit(id, signal), allowed);
  const records = useLoad("visit-services-" + id, (signal) => visitServices(id, signal), allowed);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const record = visit.data?.data;
  const reload = () => { setOpen(false); visit.reload(); records.reload(); };
  if (!allowed) return <p role="alert">Your account cannot confirm services for billing.</p>;
  return <section className="space-y-5"><WorkflowNav /><Link className="text-sm text-[#573FD1] underline" to={"/visits/" + id}>Back to visit #{id}</Link>
    <LoadState {...visit} />
    {record && <>
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-white p-5"><div><h1 className="text-2xl font-bold">Services done</h1>
        <p className="mt-2 font-semibold">{record.patient.first_name} {record.patient.last_name} · {record.patient.mrn}</p>
        <p className="mt-1 text-sm text-slate-600">Confirm consultations, dressings and procedures here so they can be billed. Tests, medicines and ward stays are added by themselves.</p></div>
        {record.status !== "cancelled" && !!records.data?.services.length && <button type="button" className={primary} onClick={() => { setNotice(""); setOpen(true); }}>Confirm a service</button>}</header>
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</p>}
      {record.status === "cancelled" && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">This visit was cancelled, so no service can be confirmed.</p>}
      <LoadState {...records} />
      {records.data && !records.data.services.length && <p className="rounded-xl border bg-white p-5 text-sm">The hospital has no services set up yet. Ask the Accountant to add them to the service list.</p>}
      {records.data && !records.data.confirmed.length && !!records.data.services.length && <p className="rounded-xl border bg-white p-5 text-sm">No service has been confirmed for this visit yet.</p>}
      {records.data?.confirmed.map((row) => <article key={row.id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-white p-5 text-sm">
        <div><h2 className="break-words text-base font-semibold">{row.name}</h2><p>Quantity {Number(row.quantity)}</p></div>
        <div className="text-slate-600 sm:text-right"><p>Done {hospitalTime(row.occurred_at)}</p><p>Confirmed by {row.confirmed_by}</p></div>
      </article>)}
      {open && records.data && <AdminModal open guard onClose={() => setOpen(false)} title="Confirm a service">
        <ConfirmForm key={record.version} visit={record} services={records.data.services} onReload={reload}
          onSaved={(name) => { setNotice(name + " is confirmed. Billing can now see it."); reload(); }} />
      </AdminModal>}
    </>}
  </section>;
}

export default function VisitServices() {
  const id = patientId(useParams().id);
  return <VisitPermission>{id ? <Workspace key={id} id={id} /> : <p role="alert">A saved numeric visit ID is required.</p>}</VisitPermission>;
}
