import { useState } from "react";
import { createStockSupplier, pharmacyRows, type SupplierInput, type StockSupplier } from "@/api/pharmacy";
import { usePatientLoad } from "@/components/patient/patientWorkspace";
import { useCommand } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import PurchasesStepTabs from "./components/PurchasesStepTabs";
import { actionButton, CommandState, field, PharmacyCard, PharmacyLoad, PharmacyTable, tableCell } from "../components/PharmacyRecords";
import { StockDocuments } from "../components/StockWorkspace";

function Suppliers() {
  const { user } = useAuth();
  const view = !!user?.permissions?.includes("stock.catalog.view");
  const manage = !!user?.permissions?.includes("stock.catalog.manage");
  const suppliers = usePatientLoad("purchase-suppliers", (signal) => pharmacyRows<StockSupplier>("/stock/catalog/suppliers", signal), view);
  const [revision, setRevision] = useState(0);
  const command = useCommand((input: SupplierInput, key) => createStockSupplier(input, key), () => {
    setRevision((value) => value + 1); suppliers.reload();
  });

  return <PharmacyCard title="Supplier Registration">
    {!view ? <p role="alert">Your account needs stock catalog access.</p> : <>
      <PharmacyLoad {...suppliers} />
      {manage && <form key={revision} className="space-y-3" onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const value = (name: string) => String(form.get(name) ?? "").trim();
        void command.submit(() => ({ code: value("code"), name: value("name"), contact_name: value("contact") || null,
          phone: value("phone") || null, address: value("address") || null, reason: value("reason"),
          current_password: String(form.get("password") ?? "") }));
        const password = event.currentTarget.elements.namedItem("password");
        if (password instanceof HTMLInputElement) password.value = "";
      }}>
        <CommandState command={command} reload={() => window.location.reload()} />
        <fieldset disabled={command.locked} className="grid gap-4 sm:grid-cols-2">
          <label>Supplier code<input className={field} name="code" required maxLength={64} pattern={String.raw`[A-Za-z0-9][A-Za-z0-9._\-]*`} /></label>
          <label>Organization name<input className={field} name="name" required maxLength={191} /></label>
          <label>Contact name<input className={field} name="contact" maxLength={191} /></label>
          <label>Phone<input className={field} name="phone" type="tel" maxLength={32} /></label>
          <label>Office address<input className={field} name="address" maxLength={2000} /></label>
          <label>Reason<input className={field} name="reason" required minLength={5} maxLength={2000} /></label>
          <label>Your current password<input className={field} name="password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
        </fieldset>
        <button className={actionButton} disabled={command.busy || command.blocked}>{command.uncertain ? "Retry same submission" : "Save supplier"}</button>
      </form>}
      {suppliers.data && <PharmacyTable columns={["Supplier ID", "Organization"]}>
        {suppliers.data.length ? suppliers.data.map(({ id, name }) => <tr key={id}><td className={tableCell}>{id}</td><td className={tableCell}>{name}</td></tr>) : null}
      </PharmacyTable>}
    </>}
  </PharmacyCard>;
}

export default function SavedPurchases() {
  const [step, setStep] = useState<1 | 2>(1);
  return <div className="space-y-4 pb-8">
    <PurchasesStepTabs activeStep={step} onStepChange={setStep} />
    {step === 1 ? <Suppliers /> : <StockDocuments title="Purchased Medications" fixedKind="receipt" />}
  </div>;
}
