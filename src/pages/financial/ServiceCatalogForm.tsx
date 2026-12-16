import { createBillingService, publishServicePrice } from "@/api/financial";
import { hospitalInstant } from "@/api/visits";
import { CommandState, CommandSubmit, control, secondary, useCommand } from "@/components/visits/visitWorkspace";

const categories = ["consultation", "procedure", "ward", "registration", "laboratory", "radiology", "other"];
const field = "block text-sm font-medium";
const text = (data: FormData, name: string) => String(data.get(name) ?? "").trim();

export default function ServiceCatalogForm({ price, onSaved, onReload, onCancel }: {
  price?: { service: number; version: number };
  onSaved: () => void;
  onReload: () => void;
  onCancel: () => void;
}) {
  const command = useCommand((data: Record<string, string>, key) => {
    const signature = { reason: data.reason, current_password: data.password };
    if (!price) {
      return createBillingService({ ...signature, code: data.code, name: data.name, category: data.category }, key);
    }
    return publishServicePrice(price.service, {
      ...signature, expected_version: price.version, unit_price: data.unit_price,
      approval_reference: data.approval_reference, is_active: data.availability === "active",
      ...(data.effective_at ? { effective_at: hospitalInstant(data.effective_at) } : {}),
    }, key);
  }, onSaved);
  const title = price ? "Publish price" : "Add service";

  return <form className="space-y-3 rounded-lg border p-4" onSubmit={(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    void command.submit(() => {
      const data = new FormData(form);
      const password = String(data.get("password") ?? "");
      const passwordInput = form.elements.namedItem("password");
      if (passwordInput instanceof HTMLInputElement) passwordInput.value = "";
      return {
        reason: text(data, "reason"), password,
        ...(price ? {
          unit_price: text(data, "unit_price"), approval_reference: text(data, "approval_reference"),
          availability: text(data, "availability"), effective_at: text(data, "effective_at"),
        } : { code: text(data, "code"), name: text(data, "name"), category: text(data, "category") }),
      } as Record<string, string>;
    });
  }}>
    <h2 className="font-semibold">{title}</h2>
    {price && <p className="text-sm text-gray-600">Latest saved price version {price.version || "—"}</p>}
    <CommandState command={command} reload={onReload} />
    <fieldset className="space-y-3" disabled={command.locked}>
      {price ? <>
        <label className={field}>Unit price (NGN)<input name="unit_price" className={control} inputMode="decimal" pattern="[0-9]{1,9}(\.[0-9]{1,6})?" maxLength={16} required /></label>
        <label className={field}>Approval reference<input name="approval_reference" className={control} minLength={5} maxLength={2000} required /></label>
        <label className={field}>Availability<select name="availability" className={control}><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
        <label className={field}>Effective time (Africa/Lagos, optional)<input type="datetime-local" name="effective_at" className={control} /></label>
      </> : <>
        <label className={field}>Service code<input name="code" className={control} pattern="[a-z][a-z0-9._\-]{0,63}" title="Start with a lowercase letter. Use lowercase letters, numbers, dots, underscores or hyphens." maxLength={64} required /></label>
        <label className={field}>Service name<input name="name" className={control} maxLength={191} required /></label>
        <label className={field}>Category<select name="category" className={control} required defaultValue=""><option value="">Choose a category</option>{categories.map((category) => <option key={category} value={category}>{category[0].toUpperCase() + category.slice(1)}</option>)}</select></label>
      </>}
      <label className={field}>Reason<textarea name="reason" className={control} minLength={5} maxLength={2000} required /></label>
      <label className={field}>Current password<input name="password" className={control} type="password" autoComplete="current-password" maxLength={1024} required /></label>
    </fieldset>
    <div className="flex gap-2">
      <CommandSubmit command={command} label={title} />
      <button type="button" className={secondary} disabled={command.busy || command.uncertain} onClick={onCancel}>Cancel</button>
    </div>
  </form>;
}
