import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiFetch } from "@/api/client/apClient";
import { patientId } from "@/api/patients";
import {
  dispenseMedication, pharmacyRows, recordMedicationReturn, stockQuantityPattern,
  type Authorization, type Dispense, type DispenseInput, type MedicationReturn, type ReturnAction, type ReturnDisposition, type ReturnInput,
  type StockBalance, type StockDrug, type StockStore,
  type MedicationAdministration,
} from "@/api/pharmacy";
import { getVisit, hospitalTime, type Visit } from "@/api/visits";
import { useAuth } from "@/context/AuthContext";
import { usePatientLoad } from "@/components/patient/patientWorkspace";
import { useAllergyCheck } from "@/components/patient/PatientAllergies";
import { useCommand } from "@/components/visits/visitWorkspace";
import { actionButton, CommandState, field, PharmacyCard, PharmacyLoad, PharmacyTable, tableCell } from "./PharmacyRecords";
import AdministrationForm from "./AdministrationForm";
import OrderNotice from "./OrderNotice";

function ReturnForm({ visit, authorization, dispenses, review, onSaved }: {
  visit: Visit; authorization: Authorization; dispenses: Dispense[];
  review?: { row: MedicationReturn; action: "return-approve" | "return-reject" };
  onSaved: () => void;
}) {
  const [disposition, setDisposition] = useState<ReturnDisposition>("usable");
  const action: ReturnAction = review?.action ?? "return-request";
  const command = useCommand((input: ReturnInput, key) => recordMedicationReturn(authorization.id, action, input, key), onSaved);
  return <form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void command.submit(() => {
      const dispenseId = review?.row.dispense_id ?? patientId(form.get("dispense"));
      if (!dispenseId || !dispenses.some(({ id }) => id === dispenseId)) throw new Error("Choose the original dispense.");
      const signature = { dispense_id: dispenseId, encounter_version: visit.version, version: authorization.version,
        reason: String(form.get("reason")).trim(), current_password: String(form.get("password")) };
      return review ? { ...signature, return_id: review.row.id } : {
        ...signature, quantity: String(form.get("quantity")).trim(), disposition, usable_confirmed: form.has("usable"),
      };
    });
    const password = event.currentTarget.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  }}>
    <CommandState command={command} reload={() => window.location.reload()} />
    <fieldset disabled={command.locked} className="grid gap-4 sm:grid-cols-2">
      {review ? <p className="sm:col-span-2">Return #{review.row.id} · {review.row.quantity} base units · {review.row.disposition}</p> : <>
        <label>Original dispense<select name="dispense" className={field} required defaultValue=""><option value="">Choose a dispense</option>
          {dispenses.map(({ id, batch_id, store_id, quantity }) => <option key={id} value={id}>#{id} · {quantity} base units · Batch {batch_id} · Store {store_id}</option>)}
        </select></label>
        <label>Quantity returned<input className={field} name="quantity" required pattern={stockQuantityPattern} inputMode="decimal" maxLength={16} /></label>
        <label>Disposition<select className={field} value={disposition} onChange={(event) => setDisposition(event.target.value as ReturnDisposition)}>
          <option value="usable">Usable</option><option value="damaged">Damaged</option><option value="expired">Expired</option>
        </select></label>
        {disposition === "usable" && <label className="flex items-center gap-2"><input type="checkbox" required name="usable" />I confirm the medication is usable.</label>}
      </>}
      <label>Reason<input className={field} name="reason" required minLength={5} maxLength={2000} /></label>
      <label>Your current password<input className={field} name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
    </fieldset>
    <button className={actionButton} disabled={command.busy || command.blocked}>{command.uncertain ? "Retry same submission" : { "return-request": "Request return", "return-approve": "Approve return", "return-reject": "Reject return" }[action]}</button>
  </form>;
}

function DispenseForm({ visit, authorization, onSaved }: { visit: Visit; authorization: Authorization; onSaved: () => void }) {
  const { user } = useAuth();
  const [storeId, setStoreId] = useState("");
  const stores = usePatientLoad("dispense-stores", (signal) => pharmacyRows<StockStore>("/stock/my-stores", signal));
  const canReadCatalog = !!user?.permissions?.includes("stock.catalog.view");
  const drug = usePatientLoad("dispense-drug-" + authorization.drug_id,
    (signal) => apiFetch<{ data: StockDrug }>("/stock/catalog/drugs/" + authorization.drug_id, { signal }), canReadCatalog);
  const balances = usePatientLoad("dispense-balance-" + storeId + "-" + authorization.drug_id,
    (signal) => pharmacyRows<StockBalance>("/stock/balances?store_id=" + storeId + "&drug_id=" + authorization.drug_id, signal), !!storeId);
  const allergies = useAllergyCheck(visit.patient_id, "confirm");
  const command = useCommand((body: DispenseInput, key) => dispenseMedication(authorization.id, body, key), onSaved);
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const available = balances.data?.filter(({ quantity, expires_on }) => Number(quantity) > 0 && expires_on > today) ?? [];

  return <div className="space-y-4">{allergies.banner}<form className="space-y-4" onSubmit={(event) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    void command.submit(() => {
      const store = stores.data?.find(({ id }) => String(id) === storeId);
      const balance = available.find(({ batch_id }) => batch_id === patientId(form.get("batch")));
      if (!store || !balance) throw new Error("Choose an available batch.");
      return { version: authorization.version, encounter_version: visit.version,
        store_id: store.id, store_version: store.version, batch_id: balance.batch_id, balance_version: balance.version,
        drug_version: drug.data?.data.version ?? authorization.snapshot.drug.version, quantity: String(form.get("quantity")).trim(),
        reason: String(form.get("reason")).trim(), current_password: String(form.get("password")), ...allergies.acknowledge() };
    });
    const password = event.currentTarget.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  }}>
    <p>Remaining to dispense: {authorization.remaining_issue_quantity} base units.</p>
    <PharmacyLoad {...stores} /><PharmacyLoad {...balances} /><PharmacyLoad {...drug} />
    <CommandState command={command} reload={() => window.location.reload()} />
    <fieldset disabled={command.locked} className="grid gap-4 sm:grid-cols-2">
      <label>Store<select className={field} required value={storeId} onChange={(event) => setStoreId(event.target.value)}>
        <option value="">Choose a store</option>{stores.data?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select></label>
      <label>Batch<select key={storeId} name="batch" className={field} required defaultValue=""><option value="">Choose a batch</option>
        {available.map((row) => <option key={row.batch_id} value={row.batch_id}>{row.batch_number} · {row.quantity} available</option>)}
      </select></label>
      <label>Base units<input className={field} name="quantity" required inputMode="decimal" pattern={stockQuantityPattern} maxLength={16} /></label>
      <label>Reason<input className={field} name="reason" required minLength={5} maxLength={2000} /></label>
      <label>Your current password<input className={field} name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
    </fieldset>
    <button className={actionButton} disabled={command.busy || command.blocked || (!command.uncertain && (!available.length || canReadCatalog && !drug.data))}>{command.uncertain ? "Retry same submission" : "Dispense medication"}</button>
  </form></div>;
}

type MedicationRecordsProps = {
  ledger?: boolean; issuesOnly?: boolean; allowDispense?: boolean; nursing?: boolean; initialVisitId?: number | null;
};

export function VisitMedicationRecords(props: Omit<MedicationRecordsProps, "initialVisitId">) {
  const [params] = useSearchParams();
  const visitId = patientId(params.get("visit"));
  if (params.has("visit") && visitId === null) return <p role="alert">Choose a saved visit.</p>;
  return <MedicationReturns key={visitId ?? "visit-picker"} initialVisitId={visitId} {...props} />;
}

export default function MedicationReturns({ ledger = false, issuesOnly = false, allowDispense = false, nursing = false, initialVisitId = null }: MedicationRecordsProps) {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const canViewStock = permissions.includes("stock.view");
  const canView = ["patients.view", "encounters.view", "prescriptions.view", "medications.view"].every((permission) => permissions.includes(permission));
  const [visitInput, setVisitInput] = useState(initialVisitId === null ? "" : String(initialVisitId));
  const [visitId, setVisitId] = useState<number | null>(initialVisitId);
  const [authorizationId, setAuthorizationId] = useState<number | null>(null);
  const [review, setReview] = useState<{ row: MedicationReturn; action: "return-approve" | "return-reject" }>();
  const [correction, setCorrection] = useState<MedicationAdministration>();
  const [notice, setNotice] = useState("");
  const [late, setLate] = useState(false);
  const [reset, setReset] = useState(0);
  const visit = usePatientLoad("pharmacy-visit-" + visitId, (signal) => getVisit(visitId!, signal), canView && visitId !== null);
  const orders = usePatientLoad("pharmacy-authorizations-" + visitId,
    (signal) => pharmacyRows<Pick<Authorization, "id" | "drug_id" | "order_status">>("/medications?encounter_id=" + visitId, signal), !!visit.data);
  const records = usePatientLoad("pharmacy-return-records-" + authorizationId, async (signal) => {
    const path = "/medications/" + authorizationId;
    const [authorization, dispenses, returns, administrations] = await Promise.all([
      apiFetch<{ data: Authorization }>(path, { signal }),
      pharmacyRows<Dispense>(path + "/dispenses", signal),
      issuesOnly || nursing ? Promise.resolve([]) : pharmacyRows<MedicationReturn>(path + "/returns", signal),
      nursing ? pharmacyRows<MedicationAdministration>(path + "/administrations", signal) : Promise.resolve([]),
    ]);
    if (authorization.data.id !== authorizationId) throw new Error("The medication record could not be confirmed.");
    return { authorization: authorization.data, dispenses, returns, administrations };
  }, !!visit.data && !!orders.data?.some(({ id }) => id === authorizationId));
  const active = visit.data?.data.status === "open" || visit.data?.data.status === "in_progress";
  const saved = () => { setReview(undefined); setCorrection(undefined); setLate(false); setReset((value) => value + 1); setNotice(nursing ? "Administration saved." : issuesOnly ? "Dispense saved." : "Return saved."); records.reload(); orders.reload(); visit.reload(); };
  const order = records.data?.authorization;
  const ended = !!order?.order_status && order.order_status !== "active";
  const ending = order?.order_status === "replaced" ? "corrected" : order?.order_status;
  // Retracted prescriptions do not take late entries.
  const lateBefore = ended && order.order_status !== "voided" && order.order_ended_at || undefined;
  const canAdminister = !!user?.roles?.includes("nurse") && permissions.includes("medications.administer");
  const canCorrect = !!user?.roles?.includes("nurse") && permissions.includes("medications.correct");

  return <div className="space-y-6 pb-8">
    <PharmacyCard title={nursing ? "Medication Administration" : issuesOnly ? "Dispensed Medication" : ledger ? "Return Logs" : "Return Medication"}>
      {!canView ? <p role="alert">Your account needs access to medication and visit records.</p> : <>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
          event.preventDefault(); setAuthorizationId(null); setReview(undefined); setCorrection(undefined); setLate(false); setNotice(""); setVisitId(patientId(visitInput));
        }}>
          <label>Visit ID<input className={field} inputMode="numeric" required pattern="[1-9][0-9]*" value={visitInput} onChange={(event) => setVisitInput(event.target.value)} /></label>
          <button className={actionButton}>Open visit</button>
          <Link className="self-center text-sm text-[#573FD1] underline" to="/visits">Find a visit</Link>
          {allowDispense && canViewStock && <Link className="self-center text-sm text-[#573FD1] underline" to="/pharmacy/stock-expiry">Stock expiry</Link>}
        </form>
        <PharmacyLoad {...visit} /><PharmacyLoad {...orders} /><PharmacyLoad {...records} />
        {visit.data && <p>{visit.data.data.patient.first_name} {visit.data.data.patient.last_name} · {visit.data.data.patient.mrn}</p>}
        {orders.data && <label className="block max-w-md">Medication authorization<select className={field} value={authorizationId ?? ""} onChange={(event) => { setReview(undefined); setCorrection(undefined); setLate(false); setNotice(""); setAuthorizationId(patientId(event.target.value)); }}>
          <option value="">{orders.data.length ? "Choose an authorization" : "No signed authorizations"}</option>
          {orders.data.map(({ id, drug_id, order_status }) => <option key={id} value={id}>Authorization #{id} · Catalog drug #{drug_id}{order_status && order_status !== "active" ? " · " + (order_status === "voided" ? "retracted" : order_status === "replaced" ? "corrected" : order_status).toUpperCase() : ""}</option>)}
        </select></label>}
        {notice && <p role="status">{notice}</p>}
        {records.data && <p className="font-semibold">{records.data.authorization.snapshot.drug.name}</p>}
        {records.data && <OrderNotice order={records.data.authorization} />}
        {records.data && visit.data && active && !ended && allowDispense && permissions.includes("medications.dispense") && canViewStock &&
          <DispenseForm key={authorizationId + ":" + reset} visit={visit.data.data} authorization={records.data.authorization} onSaved={saved} />}
        {records.data && visit.data && active && nursing && records.data.dispenses.length > 0 && (correction ? canCorrect : canAdminister && (!ended || late && !!lateBefore)) &&
          <AdministrationForm key={authorizationId + ":" + (correction?.id ?? "") + ":" + late + ":" + reset} visit={visit.data.data} authorization={records.data.authorization} dispenses={records.data.dispenses} original={correction} lateBefore={correction ? undefined : lateBefore} ending={ending} onSaved={saved} />}
        {records.data && active && nursing && lateBefore && canAdminister && !correction && !late && records.data.dispenses.length > 0 &&
          <button type="button" className="text-[#573FD1] underline" onClick={() => { setLate(true); setNotice(""); }}>Record a dose given before it was {ending}</button>}
        {correction && <button type="button" className="text-[#573FD1] underline" onClick={() => setCorrection(undefined)}>Back to administrations</button>}
        {records.data && visit.data && active && canViewStock && !nursing && !ledger && !issuesOnly && (review || permissions.includes("medications.returns.request") && records.data.dispenses.length > 0) &&
          <ReturnForm key={authorizationId + ":" + (review?.row.id ?? "") + ":" + (review?.action ?? "") + ":" + reset} visit={visit.data.data} authorization={records.data.authorization} dispenses={records.data.dispenses} review={review} onSaved={saved} />}
        {records.data && !active && <p>This visit is read-only.</p>}
        {records.data && !issuesOnly && !records.data.dispenses.length && <p>No dispenses for this authorization.</p>}
      </>}
    </PharmacyCard>
    {records.data && (nursing ? <PharmacyCard title="Administration Details"><PharmacyTable columns={["Administration", "Original dispense", "Quantity", "Observed (Lagos)", "Reason", "Status", "Action"]}>
      {records.data.administrations.length ? records.data.administrations.map((row) => <tr key={row.id}>
        {[row.id, row.dispense_id, row.quantity, hospitalTime(row.observed_at), row.reason, (row.superseded ? "Corrected" : "Signed") + (row.late_entry ? " · Late entry" : "")].map((value, index) => <td key={index} className={tableCell}>{value}</td>)}
        <td className={tableCell}>{active && canCorrect && !row.superseded && Number(row.actor_id) === user?.id && <button type="button" className="text-[#573FD1] underline" onClick={() => setCorrection(row)}>Correct</button>}</td>
      </tr>) : null}
    </PharmacyTable></PharmacyCard> : issuesOnly ? <PharmacyCard title="Dispensed Medication Details"><PharmacyTable columns={["Dispense", "Batch", "Store", "Quantity", "Recorded"]}>
      {records.data.dispenses.length ? records.data.dispenses.map((row) => <tr key={row.id}>{[row.id, row.batch_id, row.store_id, row.quantity, row.recorded_at].map((value, index) => <td key={index} className={tableCell}>{value}</td>)}</tr>) : null}
    </PharmacyTable></PharmacyCard> : <PharmacyCard title="Returned Medication Details"><PharmacyTable columns={["Return", "Original dispense", "Quantity", "Disposition", "Status", "Action"]}>
      {records.data.returns.length ? records.data.returns.map((row) => <tr key={row.id}>
        {[row.id, row.dispense_id, row.quantity, row.disposition, row.decision ?? "Pending review"].map((value, index) => <td key={index} className={tableCell}>{value}</td>)}
        <td className={tableCell}>{active && canViewStock && !ledger && !row.decision && Number(row.actor_id) !== user?.id && permissions.includes("medications.returns.approve") && <>
          <button type="button" className="mr-3 text-[#573FD1] underline" onClick={() => setReview({ row, action: "return-approve" })}>Approve</button>
          <button type="button" className="text-[#573FD1] underline" onClick={() => setReview({ row, action: "return-reject" })}>Reject</button>
        </>}</td>
      </tr>) : null}
    </PharmacyTable></PharmacyCard>)}
  </div>;
}
