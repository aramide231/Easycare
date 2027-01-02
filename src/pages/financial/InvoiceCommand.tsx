import { useState } from "react";
import { Link } from "react-router-dom";
import { allFinancialRows, hmoRecords, invoiceSources, postFinancialCommand, type BillingAccount, type BillingSource, type BillingVisit } from "@/api/financial";
import { patientId } from "@/api/patients";
import { hospitalTime } from "@/api/visits";
import { CommandState, CommandSubmit, LoadState, control, secondary, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { BillingVisitPicker } from "./BillingPatients";
import { FinancialPager, text } from "./FinancialRecords";

const labels: Record<BillingSource, string> = { performed: "Performed service", investigation: "Completed investigation", dispense: "Dispensed medication", accommodation: "Accommodation assessment" };
const money = "[0-9]+(\\.[0-9]{1,2})?";
type Line = { type: BillingSource; id: number; name: string; price: number; amount: string; quantity: string; unit: string; preauth: boolean };
/** Exact naira text from kobo, so shares and totals never pick up rounding errors. */
const kobo = (value: string) => { const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value.trim()); return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null; };
const naira = (value: number) => `${Math.floor(value / 100)}.${String(value % 100).padStart(2, "0")}`;
const shown = (value: number) => "₦" + (value / 100).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function InvoiceForm({ account, insurer, visit, onSaved, onReload }: {
  account: BillingAccount; insurer: boolean; visit: BillingVisit; onSaved: () => void; onReload: () => void;
}) {
  const [source, setSource] = useState<BillingSource>("performed");
  const [page, setPage] = useState(1);
  const [coveragePage, setCoveragePage] = useState(1);
  const [coverage, setCoverage] = useState<{ id: number; label: string }>();
  const [lines, setLines] = useState<Line[]>([]);
  const [shares, setShares] = useState<Record<string, string>>({});
  const total = lines.reduce((sum, line) => sum + (kobo(line.amount) ?? 0), 0);
  const sources = useLoad(`invoice-sources:${account.patient_id}:${visit.id}:${source}:${page}:${coverage?.id ?? ""}`,
    (signal) => invoiceSources(account.patient_id, visit.id, source, page, signal, coverage?.id), !insurer || !!coverage);
  const revoked = useLoad("invoice-revocations:" + account.patient_id, async (signal) => {
    const records = await allFinancialRows((page) => hmoRecords(account.patient_id, "revocations", page, signal));
    return new Set(records.filter((row) => row.kind === "coverage").map((row) => row.record_id));
  }, insurer && account.id !== null);
  const coverages = useLoad(`invoice-coverages:${account.patient_id}:${coveragePage}`,
    (signal) => hmoRecords(account.patient_id, "coverages", coveragePage, signal), insurer && account.id !== null);
  const command = useCommand((input: object, key) => postFinancialCommand(account, insurer ? "hmo.invoice" : "invoice", input, key), onSaved);

  function insurerShare(amount: string, patient: string) {
    const whole = kobo(amount), part = kobo(patient);
    if (whole === null || part === null || part > whole) throw new Error("The patient's share cannot be more than the charge.");
    return naira(whole - part);
  }

  function invoiceInput(data: FormData) {
    const read = (name: string) => String(data.get(name) ?? "").trim();
    const id = (name: string) => {
      const value = patientId(read(name));
      if (value === null) throw new Error("Enter the preauthorisation number for each line that has one.");
      return value;
    };
    const selected = lines.map(({ type, id: source, price, amount }, index) => insurer ? {
      type, id: source, tariff_id: price, patient_amount: read("patient-" + index), insurer_amount: insurerShare(amount, read("patient-" + index)),
      benefit_reference: read("benefit-" + index), ...(read("preauth-" + index) ? { preauth_id: id("preauth-" + index) } : {}),
    } : { type, id: source, price_id: price });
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
          // Prices belong to one plan, so items priced for another cover are cleared.
          setLines([]); setShares({}); setPage(1);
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
        <label className="text-sm">Saved source<select className={control} value="" disabled={lines.length >= 50 || insurer && !coverage} onChange={(event) => {
          const id = patientId(event.target.value);
          const row = sources.data?.data.find((item) => item.id === id);
          if (row && row.price_id !== null && row.amount !== null && !lines.some((line) => line.id === id && line.type === source))
            setLines((previous) => [...previous, { type: source, id: row.id, name: String(row.name ?? ""), price: row.price_id!, amount: row.amount!,
              quantity: String(row.quantity ?? "1"), unit: String(row.unit_price ?? ""), preauth: row.preauth_required === true }]);
        }}>
          <option value="">{insurer && !coverage ? "Choose coverage first" : sources.data?.data.length === 0 ? "No saved sources on this page" : "Add a source"}</option>
          {sources.data?.data.filter((row) => !lines.some((line) => line.id === row.id && line.type === source)).map((row) =>
            <option key={row.id} value={row.id} disabled={row.price_id === null}>#{row.id} · {row.name ? String(row.name) : row.service_id ? "Service #" + row.service_id : row.drug_id ? "Drug #" + row.drug_id : "Admission #" + row.admission_id}
              {row.occurred_at ? " · " + hospitalTime(String(row.occurred_at)) : ""}{row.amount !== null ? " · " + shown(kobo(row.amount) ?? 0) : " · no price"}</option>)}
        </select></label>
      </div>
      <LoadState {...sources} />
      {sources.data && <FinancialPager data={sources.data} onPage={setPage} />}
      {sources.data?.data.filter((row) => row.price_id === null).map((row) => <p key={row.id} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
        #{row.id}{row.name ? " " + String(row.name) : ""} cannot be billed yet. {row.price_problem} <Link className="text-[#573FD1] underline" target="_blank" rel="noreferrer"
          to={insurer ? "/hmo/service-list" : "/finance/service-list"}>{insurer ? "Open the tariff list" : "Open the price list"}</Link></p>)}
      {lines.map((line, index) => <fieldset key={line.type + line.id} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold">{line.name ? line.name + " · " : ""}{labels[line.type]} #{line.id}</legend>
        <p className="text-sm sm:col-span-2">{line.unit && `${Number(line.quantity)} × ₦${Number(line.unit).toLocaleString("en-NG", { minimumFractionDigits: 2 })} = `}<strong>{shown(kobo(line.amount) ?? 0)}</strong></p>
        {insurer && <>
          <label className="text-sm">Patient share (NGN)<input className={control} name={"patient-" + index} inputMode="decimal" pattern={money} maxLength={15} required
            value={shares[line.type + line.id] ?? ""} onChange={(event) => setShares({ ...shares, [line.type + line.id]: event.target.value })} /></label>
          <p className="text-sm">Insurer pays<strong className="mt-2 block">{(() => { const part = kobo(shares[line.type + line.id] ?? ""), whole = kobo(line.amount) ?? 0;
            return part === null ? "Enter the patient share" : part > whole ? "The patient share is more than the charge" : shown(whole - part); })()}</strong></p>
          <label className="text-sm">Benefit reference<input className={control} name={"benefit-" + index} minLength={5} maxLength={2000} required /></label>
          <label className="text-sm">Preauthorisation ID{line.preauth ? " (needed when the insurer pays)" : ", if there is one"}<input className={control} name={"preauth-" + index} inputMode="numeric" pattern="[1-9][0-9]*" /></label>
        </>}
        <button type="button" className="justify-self-start text-sm text-red-700 underline" onClick={() => setLines(lines.filter((entry) => entry !== line))}>Remove source</button>
      </fieldset>)}
      {lines.length > 0 && <p className="rounded-lg bg-violet-50 p-3 text-right font-semibold">Invoice total: {shown(total)}</p>}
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
  const [visit, setVisit] = useState<BillingVisit | null>(null);
  return <section className="space-y-3 rounded-lg border p-4">
    <h3 className="font-semibold">{insurer ? "Post an HMO invoice" : "Post a self-pay invoice"}</h3>
    {visit ? <>
      <p className="text-sm">Visit #{visit.id} · {hospitalTime(visit.opened_at)}</p>
      <InvoiceForm account={account} insurer={insurer} visit={visit} onSaved={onSaved} onReload={onReload} />
    </> : <>
      <BillingVisitPicker patient={account.patient_id} value={visit} onChange={setVisit} />
      <button type="button" className={secondary} onClick={onReload}>Close form</button>
    </>}
  </section>;
}
