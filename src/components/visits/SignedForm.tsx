import type { ReactNode } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { SessionChangedError } from "@/api/client/apClient";
import { hospitalInstant } from "@/api/visits";
import { CommandState, CommandSubmit, control, secondary, useCommand } from "./visitWorkspace";

export type FieldSpec = {
  name: string;
  label: string;
  type?: "id" | "decimal" | "integer" | "date" | "datetime-local" | "checkbox" | "file" | "textarea";
  choices?: readonly string[];
  optional?: boolean;
  value?: string | number;
  maxLength?: number;
};

export const fieldText = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
export function formValues(fields: FieldSpec[], data: FormData) {
  const values: Record<string, string | number | boolean> = {};
  for (const field of fields) {
    const value = fieldText(data, field.name);
    if (field.type === "checkbox") values[field.name] = data.has(field.name);
    else if (value) values[field.name] = field.type === "id" || field.type === "integer" ? Number(value)
      : field.type === "datetime-local" ? hospitalInstant(value) : value;
  }
  return values;
}

export function FormField({ field }: { field: FieldSpec }) {
  const { name, label, type, choices, optional, value, maxLength } = field;
  if (type === "checkbox") return <label className="flex items-center gap-2 text-sm">
    <input type="checkbox" name={name} required={!optional} />{label}
  </label>;
  return <label className="block text-sm font-medium">{label}
    {choices ? <select className={control} name={name} defaultValue={value ?? ""} required={!optional}>
      <option value="">Select</option>{choices.map((choice) => <option key={choice} value={choice}>{choice.replace(/_/g, " ")}</option>)}
    </select> : type === "textarea" ? <textarea className={control} name={name} defaultValue={value} required={!optional} maxLength={maxLength ?? 2000} rows={3} />
      : <input className={control} name={name} defaultValue={value} required={!optional}
        type={type === "id" || type === "integer" ? "number" : type === "decimal" ? "text" : type ?? "text"}
        min={type === "id" ? 1 : type === "integer" ? 0 : undefined}
        inputMode={type === "decimal" ? "decimal" : undefined}
        pattern={type === "decimal" ? "[0-9]+(\\.[0-9]{1,6})?" : undefined}
        maxLength={maxLength ?? (type === "decimal" ? 16 : 191)} accept={type === "file" ? ".csv,text/csv" : undefined} />}
  </label>;
}

export default function SignedForm<T extends object>({ title, fields = [], build, send, onSaved, onClose, onReload, children }: {
  title: string;
  fields?: FieldSpec[];
  build: (data: FormData) => T | Promise<T>;
  send: (data: T & { reason: string; current_password: string }, key: string) => Promise<unknown>;
  onSaved: () => void;
  onClose: () => void;
  onReload: () => void;
  children?: ReactNode;
}) {
  const command = useCommand(async (entries: [string, FormDataEntryValue, string?][], key) => {
    const revision = useAuthStore.getState().revision;
    const input = new FormData();
    entries.forEach(([name, value, filename]) => {
      if (typeof value === "string") input.append(name, value);
      else input.append(name, value, filename);
    });
    const payload = await build(input);
    if (useAuthStore.getState().revision !== revision) throw new SessionChangedError();
    return send({ ...payload, reason: fieldText(input, "reason"), current_password: String(input.get("current_password") ?? "") }, key);
  }, onSaved);
  return <form className="space-y-3 rounded-lg border bg-white p-4" onSubmit={(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    void command.submit(() => {
      const data = new FormData(form);
      const password = form.elements.namedItem("current_password");
      if (password instanceof HTMLInputElement) password.value = "";
      return Array.from(data.entries(), ([name, value]): [string, FormDataEntryValue, string?] =>
        [name, value, typeof value === "string" ? undefined : value.name]);
    });
  }}>
    <h3 className="font-semibold">{title}</h3>
    <CommandState command={command} reload={onReload} />
    <fieldset className="space-y-3" disabled={command.locked}>
      {fields.map((field) => <FormField key={field.name} field={field} />)}
      {children}
      <label className="block text-sm font-medium">Reason<textarea className={control} name="reason" required minLength={5} maxLength={2000} rows={2} /></label>
      <label className="block text-sm font-medium">Current password<input className={control} name="current_password" type="password" autoComplete="current-password" required maxLength={1024} /></label>
    </fieldset>
    <div className="flex gap-2">
      <CommandSubmit command={command} label={title} />
      <button type="button" className={secondary} disabled={command.busy || command.uncertain} onClick={onClose}>Cancel</button>
    </div>
  </form>;
}
