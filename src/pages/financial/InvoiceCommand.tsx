import { useState } from "react";
import { Link } from "react-router-dom";
import { allFinancialRows, hmoRecords, invoiceSources, postFinancialCommand, type BillingAccount, type BillingSource } from "@/api/financial";
import { patientId } from "@/api/patients";
import { hospitalTime, listVisits, type Visit } from "@/api/visits";
import { CommandState, CommandSubmit, LoadState, Pager, control, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { FinancialPager, text } from "./FinancialRecords";

const labels: Record<BillingSource, string> = { performed: "Performed service", investigation: "Completed investigation", dispense: "Dispensed medication", accommodation: "Accommodation assessment" };
const money = "[0-9]+(\\.[0-9]{1,2})?";
type Line = { type: BillingSource; id: number };

function InvoiceForm({ account, insurer, visit, onSaved, onReload }: {
  account: BillingAccount; insurer: boolean; visit: Visit; onSaved: () => void; onReload: () => void;
}) {
  const [source, setSource] = useState<BillingSource>("performed");
  const [page, setPage] = useState(1);
  const [coveragePage, setCoveragePage] = useState(1);
  const [coverage, setCoverage] = useState<{ id: number; label: string }>();
  const [lines, setLines] = useState<Line[]>([]);
  const sources = useLoad(`invoice-sources:${account.patient_id}:${visit.id}:${source}:${page}`,
    (signal) => invoiceSources(account.patient_id, visit.id, source, page, signal));
  const revoked = useLoad("invoice-revocations:" + account.patient_id, async (signal) => {
    const records = await allFinancialRows((page) => hmoRecords(account.patient_id, "revocations", page, signal));
    return new Set(records.filter((row) => row.kind === "coverage").map((row) => row.record_id));
  }, insurer && account.id !== null);
  const coverages = useLoad(`invoice-coverages:${account.patient_id}:${coveragePage}`,
    (signal) => hmoRecords(account.patient_id, "coverages", coveragePage, signal), insurer && account.id !== null);
  const command = useCommand((input: object, key) => postFinancialCommand(account, insurer ? "hmo.invoice" : "invoice", input, key), onSaved);

  function invoiceInput(data: FormData) {
    const read = (name: string) => String(data.get(name) ?? "").trim();
    const id = (name: string) => {
      const value = patientId(read(name));
      if (value === null) throw new Error("Select a saved price or tariff record for each line.");
      return value;
    };
    const selected = lines.map((line, index) => insurer ? {
      ...line, tariff_id: id("price-" + index), patient_amount: read("patient-" + index), insurer_amount: read("insurer-" + index),
      benefit_reference: read("benefit-" + index), ...(read("preauth-" + index) ? { preauth_id: id("preauth-" + index) } : {}),
    } : { ...line, price_id: line.type === "accommodation" ? line.id : id("price-" + index) });
    return {
      encounter_id: visit.id, encounter_version: visit.version, sources: selected, reason: read("reason"),
      current_password: String(data.get("password") ?? ""),
      ...(insurer ? { coverage_id: coverage?.id, split_confirmed: data.has("confirmed") } : { self_pay_confirmed: data.has("confirmed") }),
    };
  }

  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void command.submit(() => invoiceInput(data));
    const password = form.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  }}>
    <CommandState command={command} reload={onReload} />
    <fieldset disabled={command.locked} className="space-y-4">
      {insurer && <div className="space-y-2">
        <LoadState {...coverages} />
        <LoadState {...revoked} />
        <label className="block text-sm">Verified coverage<select className={control} value={coverage?.id ?? ""} required onChange={(event) => {
          const row = coverages.data?.data.find((item) => item.id === patientId(event.target.value));
          setCoverage(row ? { id: row.id, label: `#${row.id} · ${text(row.valid_from)} to ${text(row.valid_until)}` } : undefined);
        }}>
          <option value="">Choose coverage</option>
          {coverage && !coverages.data?.data.some((row) => row.id === coverage.id) && <option value={coverage.id}>{coverage.label}</option>}
          {revoked.data && coverages.data?.data.filter((row) => !revoked.data?.has(row.id)).map((row) => <option key={row.id} value={row.id}>#{row.id} · {text(row.valid_from)} to {text(row.valid_until)}</option>)}
        </select></label>
        {coverages.data && <FinancialPager data={coverages.data} onPage={setCoveragePage} />}
      </div>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Source type<select className={control} value={source} onChange={(event) => {
          setSource(event.target.value as BillingSource); setPage(1);
        }}>{Object.entries(labels).filter(([kind]) => !insurer || kind !== "accommodation").map(([kind, label]) =>
          <option key={kind} value={kind}>{label}</option>)}</select></label>
        <label className="text-sm">Saved source<select className={control} value="" disabled={lines.length >= 50} onChange={(event) => {
          const id = patientId(event.target.value);
          if (id && sources.data?.data.some((row) => row.id === id) && !lines.some((line) => line.id === id && line.type === source))
            setLines((previous) => [...previous, { type: source, id }]);
        }}>
          <option value="">{sources.data?.data.length === 0 ? "No saved sources on this page" : "Add a source"}</option>
          {sources.data?.data.filter((row) => !lines.some((line) => line.id === row.id && line.type === source)).map((row) =>
            <option key={row.id} value={row.id}>#{row.id} · {row.service_id ? "Service #" + row.service_id : row.drug_id ? "Drug #" + row.drug_id : "Admission #" + row.admission_id}
              {row.occurred_at ? " · " + hospitalTime(String(row.occurred_at)) : ""}</option>)}
        </select></label>
      </div>
      <LoadState {...sources} />
      {sources.data && <FinancialPager data={sources.data} onPage={setPage} />}
      {lines.length > 0 && <Link className="text-sm text-[#573FD1] underline" target="_blank" rel="noreferrer"
        to={insurer ? "/hmo/service-list" : "/finance/service-list"}>{insurer ? "Review approved tariff rows" : "Review saved service prices"}</Link>}
      {lines.map((line, index) => <fieldset key={line.type + line.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold">{labels[line.type]} #{line.id}</legend>
        {line.type !== "accommodation" && <label className="text-sm">{insurer ? "Approved tariff row ID" : "Effective price ID"}
          <input className={control} name={"price-" + index} inputMode="numeric" pattern="[1-9][0-9]*" required /></label>}
        {insurer && <>
          <label className="text-sm">Patient share (NGN)<input className={control} name={"patient-" + index} inputMode="decimal" pattern={money} maxLength={15} required /></label>
          <label className="text-sm">Insurer share (NGN)<input className={control} name={"insurer-" + index} inputMode="decimal" pattern={money} maxLength={15} required /></label>
          <label className="text-sm">Benefit reference<input className={control} name={"benefit-" + index} minLength={5} maxLength={2000} required /></label>
          <label className="text-sm">Preauthorisation ID, if required<input className={control} name={"preauth-" + index} inputMode="numeric" pattern="[1-9][0-9]*" /></label>
        </>}
        <button type="button" className="justify-self-start text-sm text-red-700 underline" onClick={() => setLines(lines.filter((entry) => entry !== line))}>Remove source</button>
      </fieldset>)}
      <label className="flex items-center gap-2 text-sm"><input name="confirmed" type="checkbox" required />
        {insurer ? "I verified the patient and insurer shares." : "I verified this is a self-pay invoice."}</label>
      <label className="block text-sm">Reason<input className={control} name="reason" minLength={5} maxLength={2000} required /></label>
      <label className="block text-sm">Your current password<input className={control} name="password" type="password" autoComplete="current-password" maxLength={1024} required /></label>
    </fieldset>
    <CommandSubmit command={command} label="Post invoice" disabled={!command.uncertain && (!lines.length || insurer && !coverage)} />
    <button type="button" disabled={command.busy || command.uncertain} className="ml-3 text-sm underline disabled:opacity-50" onClick={onReload}>Close form</button>
  </form>;
}

export default function InvoiceCommand({ account, insurer, onSaved, onReload }: {
  account: BillingAccount; insurer: boolean; onSaved: () => void; onReload: () => void;
}) {
  const [page, setPage] = useState(1);
  const [visit, setVisit] = useState<Visit>();
  const visits = useLoad(`invoice-visits:${account.patient_id}:${page}`,
    (signal) => listVisits({ patient_id: account.patient_id, page }, false, signal), !visit);
  return <section className="space-y-3 rounded-lg border p-4">
    <h3 className="font-semibold">{insurer ? "Post an HMO invoice" : "Post a self-pay invoice"}</h3>
    {visit ? <>
      <p className="text-sm">Visit #{visit.id} · {hospitalTime(visit.opened_at)}</p>
      <InvoiceForm account={account} insurer={insurer} visit={visit} onSaved={onSaved} onReload={onReload} />
    </> : <>
      <LoadState {...visits} />
      {visits.data && <>
        <label className="block text-sm">Saved patient visit<select className={control} value="" onChange={(event) =>
          setVisit(visits.data?.data.find((row) => row.id === patientId(event.target.value) && row.patient_id === account.patient_id))}>
          <option value="">{visits.data.data.length ? "Choose a visit" : "No saved visits"}</option>
          {visits.data.data.filter((row) => row.patient_id === account.patient_id).map((row) =>
            <option key={row.id} value={row.id}>#{row.id} · {hospitalTime(row.opened_at)}</option>)}
        </select></label>
        <Pager meta={visits.data.meta} onPage={setPage} />
      </>}
      <button type="button" className={secondary} onClick={onReload}>Close form</button>
    </>}
  </section>;
}
