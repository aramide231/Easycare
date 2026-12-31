import type { Authorization, AdministrationInput, Dispense, MedicationAdministration } from "@/api/pharmacy";
import { signAdministration, stockQuantityPattern } from "@/api/pharmacy";
import { patientId } from "@/api/patients";
import { hospitalInput, hospitalInstant, hospitalTime, type Visit } from "@/api/visits";
import { useAllergyCheck } from "@/components/patient/PatientAllergies";
import { useCommand } from "@/components/visits/visitWorkspace";
import { actionButton, CommandState, field } from "./PharmacyRecords";

export default function AdministrationForm({ visit, authorization, dispenses, original, lateBefore, ending = "stopped", onSaved }: {
  visit: Visit; authorization: Authorization; dispenses: Dispense[]; original?: MedicationAdministration; lateBefore?: string; ending?: string; onSaved: () => void;
}) {
  const allergies = useAllergyCheck(visit.patient_id, original ? "off" : "confirm");
  const command = useCommand((data: AdministrationInput, key) => signAdministration(authorization.id, data, key), onSaved);
  return <div className="space-y-4">{allergies.banner}<form className="space-y-4" onSubmit={(event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void command.submit(() => {
      const dispenseId = original?.dispense_id ?? patientId(form.get("dispense"));
      if (!dispenseId || !dispenses.some(({ id }) => id === dispenseId)) throw new Error("Choose the original dispense.");
      const observed = String(form.get("observed_at"));
      if (lateBefore && Date.parse(hospitalInstant(observed)) >= Date.parse(lateBefore)) throw new Error("The time given must be before the prescription was " + ending + ".");
      return { dispense_id: dispenseId, version: authorization.version, encounter_version: visit.version,
        quantity: String(form.get("quantity")).trim(), reason: String(form.get("reason")).trim(),
        observed_at: original && observed === hospitalInput(original.observed_at) ? original.observed_at : hospitalInstant(observed),
        current_password: String(form.get("password")), ...(original && { administration_id: original.id }), ...(lateBefore && { late_entry: true as const }), ...allergies.acknowledge() };
    });
    const password = event.currentTarget.elements.namedItem("password");
    if (password instanceof HTMLInputElement) password.value = "";
  }}>
    <CommandState command={command} reload={() => window.location.reload()} />
    <fieldset disabled={command.locked} className="grid gap-4 sm:grid-cols-2">
      {lateBefore && <p className="sm:col-span-2 font-semibold">Late entry: only for a dose that was given before the prescription was {ending} on {hospitalTime(lateBefore)} (Lagos). It is marked as a late entry.</p>}
      {original ? <p className="sm:col-span-2">Correcting administration #{original.id}. The original stays in the record.</p> :
        <label>Original dispense<select name="dispense" className={field} required defaultValue=""><option value="">Choose a dispense</option>
          {dispenses.map(({ id, quantity }) => <option key={id} value={id}>#{id} · {quantity} base units issued</option>)}
        </select></label>}
      <label>Base units administered<input className={field} name="quantity" required pattern={stockQuantityPattern} inputMode="decimal" maxLength={16} defaultValue={original?.quantity} /></label>
      <label>{lateBefore ? "Time the dose was given (Lagos)" : "Observed time (Lagos)"}<input className={field} name="observed_at" type="datetime-local" required max={lateBefore && hospitalInput(lateBefore)} defaultValue={original ? hospitalInput(original.observed_at) : undefined} /></label>
      <label>{lateBefore ? "Reason for the late entry" : "Reason"}<input className={field} name="reason" required minLength={5} maxLength={2000} /></label>
      <label>Your current password<input className={field} name="password" type="password" required autoComplete="current-password" maxLength={1024} /></label>
    </fieldset>
    <button className={actionButton} disabled={command.busy || command.blocked}>{command.uncertain ? "Retry same submission" : original ? "Sign correction" : lateBefore ? "Sign late entry" : "Sign administration"}</button>
  </form></div>;
}
