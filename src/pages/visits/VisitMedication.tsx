import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import {
  authorizeMedication, canAuthorizeMedication, pharmacyRows, prescriptionLines, stockQuantityPattern,
  type AuthorizeInput, type CatalogDrug, type PrescriptionLine,
} from "@/api/pharmacy";
import { patientId, type PatientPage } from "@/api/patients";
import { apiFetch } from "@/api/client/apClient";
import { getVisit, hospitalTime, type Visit } from "@/api/visits";
import { AdminModal } from "@/components/admin/adminUi";
import { useAllergyCheck } from "@/components/patient/PatientAllergies";
import { patientControl } from "@/components/patient/patientWorkspace";
import { CommandState, CommandSubmit, LoadState, VisitPermission, WorkflowNav, primary, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";

const joined = (...values: (string | null)[]) => values.filter(Boolean).join(" · ");
const amountText = (value: string | null, unit: string | null) => value === null ? null : Number(value) + (unit ? " " + unit : "");
const drugLabel = (drug: CatalogDrug) => joined(drug.name, drug.strength, drug.dosage_form);

function LineSummary({ line }: { line: PrescriptionLine }) {
  return <div className="min-w-0 text-sm">
    <h3 className="break-words text-base font-semibold">{joined(line.medication_name, line.strength, line.form)}</h3>
    <p className="break-words">{joined(line.dose, line.route, line.frequency)}</p>
    <p className="text-slate-600">{joined(line.duration_value && "For " + amountText(line.duration_value, line.duration_unit), line.quantity && "Quantity " + amountText(line.quantity, line.quantity_unit)) || "No duration or quantity was prescribed"}</p>
    {line.instructions && <p className="whitespace-pre-wrap break-words text-slate-600">{line.instructions}</p>}
  </div>;
}

function AuthorizeForm({ visit, line, onSaved, onReload }: { visit: Visit; line: PrescriptionLine; onSaved: () => void; onReload: () => void }) {
  const [term, setTerm] = useState(line.medication_name);
  const [search, setSearch] = useState(line.medication_name);
  const [drug, setDrug] = useState<CatalogDrug | null>(null);
  const drugs = useLoad("authorize-drugs-" + search, (signal) => apiFetch<PatientPage<CatalogDrug>>(
    "/stock/catalog/drugs?active=1&per_page=25&q=" + encodeURIComponent(search), { signal }), !drug);
  const units = useLoad("authorize-units", (signal) => pharmacyRows<{ id: number; name: string }>("/stock/catalog/units", signal));
  const allergies = useAllergyCheck(visit.patient_id, "confirm");
  const command = useCommand((input: AuthorizeInput, key) => authorizeMedication(input, key), onSaved);
  const unit = drug && units.data?.find(({ id }) => id === drug.base_unit_id)?.name;
  const assignment = visit.current_assignment;
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void command.submit(() => {
      if (!drug) throw new Error("Choose the medicine the pharmacy may issue.");
      if (!assignment) throw new Error("This visit is no longer assigned to you.");
      return { prescription_item_id: line.id, prescription_version: line.prescription_version, encounter_version: visit.version,
        assignment_id: assignment.id, assignment_version: assignment.version, drug_id: drug.id, drug_version: drug.version,
        maximum_quantity: String(form.get("quantity")).trim(), reason: String(form.get("reason")).trim(),
        current_password: String(form.get("password")), ...allergies.acknowledge() };
    });
    const password = event.currentTarget.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  };
  return <div data-modal-body className="space-y-5 overflow-y-auto p-6">
    <div className="rounded-lg border p-4"><p className="mb-1 text-xs font-medium uppercase text-slate-500">Prescribed</p><LineSummary line={line} /></div>
    {allergies.banner}
    {!drug && <section className="space-y-3" aria-label="Choose the medicine">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); setSearch(term.trim().slice(0, 100)); }}>
        <label className="min-w-0 flex-1 text-sm font-medium">Find the medicine in the hospital list<input className={patientControl} value={term} maxLength={100} onChange={(event) => setTerm(event.target.value)} /></label>
        <button className={secondary}>Search medicines</button>
      </form>
      <LoadState {...drugs} />
      {drugs.data && !drugs.data.data.length && <p className="text-sm">No medicine in the hospital list matches. Try a shorter name, or ask the Chief Pharmacist to add it.</p>}
      {drugs.data?.data.map((row) => <button type="button" key={row.id} className="block w-full rounded-lg border p-3 text-left text-sm hover:bg-violet-50" onClick={() => setDrug(row)}>
        <strong>{drugLabel(row)}</strong>{(row.generic_name || row.brand_name) && <span className="block text-slate-600">{joined(row.generic_name, row.brand_name)}</span>}</button>)}
      {drugs.data && drugs.data.meta.last_page > 1 && <p className="text-sm text-slate-600">Only the first 25 matches are shown. Search for a longer name to narrow them.</p>}
    </section>}
    {drug && <form className="space-y-4" onSubmit={submit}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-violet-50 p-4 text-sm"><p>Pharmacy may issue: <strong>{drugLabel(drug)}</strong></p>
        {!command.locked && <button type="button" className={secondary} onClick={() => setDrug(null)}>Choose another medicine</button>}</div>
      <LoadState {...units} />
      <CommandState command={command} reload={onReload} />
      <fieldset disabled={command.locked} className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Most the pharmacy may issue{unit ? ", counted in " + unit : ""} *<input className={patientControl} name="quantity" required inputMode="decimal" pattern={stockQuantityPattern} maxLength={16} />
          <span className="mt-1 block text-xs font-normal text-slate-600">This is the total for the whole prescription. Returned medication does not add to it.</span></label>
        <label className="text-sm font-medium">Reason *<input className={patientControl} name="reason" required minLength={5} maxLength={2000} defaultValue="Authorized as prescribed" /></label>
        <label className="text-sm font-medium">Your current password *<input className={patientControl} name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
      </fieldset>
      <p className="text-sm text-slate-600">You are signing this authorization. It cannot be edited. To change it, correct the prescription before anything is issued.</p>
      <CommandSubmit command={command} label="Sign authorization" disabled={!command.uncertain && !unit} />
    </form>}
  </div>;
}

function Workspace({ id }: { id: number }) {
  const { user } = useAuth();
  const allowed = canAuthorizeMedication(user);
  const visit = useLoad("medication-visit-" + id, (signal) => getVisit(id, signal), allowed);
  const lines = useLoad("medication-lines-" + id, (signal) => prescriptionLines(id, signal), allowed);
  const [selected, setSelected] = useState<PrescriptionLine | null>(null);
  const [notice, setNotice] = useState("");
  const record = visit.data?.data;
  const active = !!record && ["open", "in_progress"].includes(record.status);
  const own = record?.current_assignment?.doctor_id === user?.id;
  const reload = () => { setSelected(null); visit.reload(); lines.reload(); };
  if (!allowed) return <p role="alert">Only doctors with medication access can authorize medication.</p>;
  return <section className="space-y-5"><WorkflowNav /><Link className="text-sm text-[#573FD1] underline" to={"/visits/" + id}>Back to visit #{id}</Link>
    <LoadState {...visit} />
    {record && <>
      <header className="rounded-xl border bg-white p-5"><h1 className="text-2xl font-bold">Authorize medication</h1>
        <p className="mt-2 font-semibold">{record.patient.first_name} {record.patient.last_name} · {record.patient.mrn}</p>
        <p className="mt-1 text-sm text-slate-600">The pharmacy can only issue a prescribed medicine after you authorize it here.</p></header>
      {notice && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</p>}
      {!active ? <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">This visit is closed or cancelled, so nothing more can be authorized.</p>
        : !own && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">Only the doctor this visit is assigned to now can authorize medication.</p>}
      <LoadState {...lines} />
      {lines.data && !lines.data.length && <p className="rounded-xl border bg-white p-5 text-sm">This visit has no signed active prescription. <Link className="text-[#573FD1] underline" to={"/visits/" + id + "/clinical?kind=prescription"}>Open prescriptions</Link></p>}
      {lines.data?.map((line) => <article key={line.id} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-white p-5">
        <div className="min-w-0 space-y-2"><LineSummary line={line} /><Link className="text-sm text-[#573FD1] underline" to={"/visits/" + id + "/clinical?kind=prescription&record=" + line.prescription_id}>Prescription #{line.prescription_id}</Link></div>
        {line.authorization ? <div className="text-sm"><p className="font-semibold text-green-800">Authorized</p><p>{line.authorization.drug_name}, up to {Number(line.authorization.maximum_quantity)}</p><p className="text-slate-600">{hospitalTime(line.authorization.recorded_at)}</p></div>
          : active && own ? <button type="button" className={primary} onClick={() => { setNotice(""); setSelected(line); }}>Authorize</button>
            : <p className="text-sm font-medium">Not authorized yet</p>}
      </article>)}
      {selected && active && own && <AdminModal open guard onClose={() => setSelected(null)} title="Authorize medication" size="lg">
        <AuthorizeForm key={selected.id + ":" + record.version} visit={record} line={selected} onReload={reload}
          onSaved={() => { setNotice(selected.medication_name + " is authorized. The pharmacy can now issue it."); reload(); }} />
      </AdminModal>}
    </>}
  </section>;
}

export default function VisitMedication() {
  const id = patientId(useParams().id);
  return <VisitPermission>{id ? <Workspace key={id} id={id} /> : <p role="alert">A saved numeric visit ID is required.</p>}</VisitPermission>;
}
