import { useEffect, useRef, useState, type FormEvent } from "react";
import { WriteAttempt, isUncertainWrite, writeErrorMessage } from "@/api/client/writeAttempt";
import { ApiError } from "@/api/client/apClient";
import { issueResetCode, listStaff, saveStaff, staffOptions, type ManagedStaff, type StaffInput, type StaffOptions, type StaffPage } from "@/api/staff";
import { accessLabel, accessRoles, changeTitle, departmentTitles, heldTitle } from "@/lib/staffRoles";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { restoreSession } from "@/api/auth/session";
import { useSearchParams } from "react-router-dom";
import { Check, Copy, KeyRound, Pencil, Plus, RefreshCw, Search } from "lucide-react";
import { toast } from "react-toastify";
import { AccountStatus, AdminModal, EmptyState, ModalBody, ModalFooter, NameAvatar, Notice, PageFooter, PageHeader, TableSkeleton, adminCard, adminControl as control, adminPrimary as primary, adminRowAction, adminSecondary as secondary, adminTh, modalForm } from "@/components/admin/adminUi";

const blank: StaffInput = {
  username: "", first_name: "", last_name: "", middle_name: null, email: null,
  staff_code: null, department_id: null, role_codes: [], is_active: true, current_password: "",
};
const textFields = [
  ["first_name", "First name"], ["last_name", "Last name"], ["middle_name", "Middle name"],
  ["email", "Email (optional)"], ["staff_code", "Staff code (optional)"],
] as const;

export default function StaffAdministration() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const initialQuery = params.get("q")?.slice(0, 100) ?? "";
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState(initialQuery);
  const [search, setSearch] = useState(initialQuery);
  const [result, setResult] = useState<StaffPage | null>(null);
  const [options, setOptions] = useState<StaffOptions | null>(null);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [editing, setEditing] = useState<ManagedStaff | "new" | null>(null);
  const [draft, setDraft] = useState<StaffInput>(blank);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const attempt = useRef(new WriteAttempt());
  const resetAttempt = useRef(new WriteAttempt());
  const [uncertain, setUncertain] = useState(false);
  const [resetUncertain, setResetUncertain] = useState(false);
  const [resetTarget, setResetTarget] = useState<ManagedStaff | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [verified, setVerified] = useState(false);
  const [created, setCreated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resetResult, setResetResult] = useState<{ code: string; expires: string } | null>(null);
  const canManage = user?.permissions?.includes("staff.manage") ?? false;
  const canReset = user?.permissions?.includes("staff.reset_password") ?? false;
  const self = editing !== null && editing !== "new" && editing.id === user?.id;
  const id = user?.id;

  useEffect(() => {
    let active = true;
    setLoading(true); setError("");
    if (!canManage) { setResult(null); setLoading(false); return; }
    Promise.all([listStaff(search, page), staffOptions()]).then(([staff, catalogs]) => {
      if (active) { setResult(staff); setOptions(catalogs.data); }
    }).catch((cause: unknown) => {
      if (active) { setResult(null); setError(cause instanceof Error ? cause.message : "Unable to load staff."); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, page, revision, canManage, canReset, id]);

  useEffect(() => {
    setEditing(null); setResetTarget(null); setResetResult(null);
    setDraft(blank); setResetPassword(""); setOptions(null); setResult(null);
  }, [id, canManage, canReset]);

  function field<K extends keyof StaffInput>(key: K, value: StaffInput[K]) {
    if (key !== "current_password") attempt.current.reset();
    setDirty(true);
    setDraft((old) => ({ ...old, [key]: value }));
  }
  const setTitle = (code: string) => options && field("role_codes", changeTitle(options, draft.role_codes, code));
  const setDepartment = (departmentId: number | null) => {
    field("department_id", departmentId);
    if (options && heldTitle(options, draft.role_codes)) setTitle("");
  };
  const title = options && heldTitle(options, draft.role_codes);
  const closePanels = () => {
    // After an unconfirmed or refused save the list may be out of date, so fetch it again.
    if (uncertain || resetUncertain || formError) setRevision((value) => value + 1);
    attempt.current.reset(); resetAttempt.current.reset();
    setUncertain(false); setResetUncertain(false); setFormError("");
    setEditing(null); setResetTarget(null); setResetResult(null);
    setDraft(blank); setDirty(false); setResetPassword(""); setVerified(false);
    setCreated(false); setCopied(false);
  };
  const openReset = (staff: ManagedStaff, justCreated = false) => { closePanels(); setCreated(justCreated); setResetTarget(staff); };
  const openEditor = (staff: ManagedStaff | "new") => {
    closePanels(); setEditing(staff);
    setDraft(staff === "new" ? { ...blank, role_codes: [] } : {
      first_name: staff.first_name, last_name: staff.last_name, middle_name: staff.middle_name,
      email: staff.email, staff_code: staff.staff_code, department_id: staff.department?.id ?? null,
      role_codes: staff.roles.map((role) => role.code), is_active: staff.is_active,
      version: staff.version, current_password: "",
    });
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (editing === null || busy) return;
    setBusy(true); setFormError("");
    try {
      const response = await saveStaff(editing === "new" ? null : editing.id, draft, attempt.current.key());
      attempt.current.reset(); setUncertain(false);
      setEditing(null); setDraft(blank); setDirty(false); setRevision((value) => value + 1);
      toast.success(editing === "new" ? "Staff account created." : "Staff account updated.");
      if (editing === "new" && canReset && response.data.is_active) openReset(response.data, true);
      if (response.data.id === user?.id) await restoreSession();
    } catch (cause) {
      setUncertain((old) => old || isUncertainWrite(cause));
      setFormError(cause instanceof ApiError && cause.code === "conflict"
        ? "This account changed while you were editing. Cancel, then open it again to edit the latest record."
        : writeErrorMessage(cause));
      setDraft((value) => ({ ...value, current_password: "" }));
    } finally { setBusy(false); }
  };
  const issue = async (event: FormEvent) => {
    event.preventDefault();
    if (!resetTarget || !verified || busy) return;
    setBusy(true); setFormError("");
    try {
      const response = await issueResetCode(resetTarget, resetPassword, resetAttempt.current.key());
      resetAttempt.current.reset(); setResetUncertain(false);
      setResetTarget(response.data.user);
      setResetResult({ code: response.data.reset_code, expires: response.data.expires_at });
      setResetPassword(""); setRevision((value) => value + 1);
    } catch (cause) {
      setResetUncertain((old) => old || isUncertainWrite(cause));
      setFormError(cause instanceof ApiError && cause.code === "conflict"
        ? "This account changed. Close this window and try again with the latest record."
        : writeErrorMessage(cause));
      setResetPassword("");
    } finally { setBusy(false); }
  };

  const copyCode = async (code: string) => {
    try { await navigator.clipboard.writeText(code); setCopied(true); }
    catch { toast.error("Copying is blocked in this browser. Select the code and copy it."); }
  };

  if (!canManage) return <p role="alert">Your account does not have staff administration permission.</p>;
  return <div>
    <PageHeader title="Staff Accounts" description="Create staff accounts, choose their access and issue password reset codes.">
      <button type="button" className={primary} disabled={!options || busy} onClick={() => openEditor("new")}><Plus className="h-4 w-4" aria-hidden />Create staff account</button>
    </PageHeader>

    <section className={adminCard}>
      <form className="flex flex-wrap gap-3 border-b border-gray-200 p-4" onSubmit={(event) => { event.preventDefault(); setSearch(query.trim()); setPage(1); }}>
        <div className="relative min-w-[12rem] flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" aria-hidden />
          <input type="search" aria-label="Search staff" placeholder="Search name or username" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={100} className={cn(control, "mt-0 pl-9")} />
        </div>
        <button className={secondary} disabled={loading}>Search</button>
        {search && <button type="button" className={secondary} disabled={loading} onClick={() => { setQuery(""); setSearch(""); setPage(1); }}>Clear</button>}
        <button type="button" className={secondary} disabled={loading || busy} onClick={() => setRevision((value) => value + 1)}><RefreshCw className={"h-4 w-4" + (loading ? " animate-spin" : "")} aria-hidden />Reload</button>
      </form>
      {error && <div className="p-4"><Notice tone="error"><p>{error}</p><button type="button" className="mt-2 font-medium underline" onClick={() => setRevision((value) => value + 1)}>Try again</button></Notice></div>}
      {loading && !result && <TableSkeleton label="Loading staff..." />}
      {result && <div aria-busy={loading} className={loading ? "opacity-60" : ""}>
        {result.data.length > 0 ? <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50"><tr>{["Staff member", "Department", "Roles", "Status", "Actions"].map((heading) => <th key={heading} scope="col" className={adminTh}>{heading}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-100">{result.data.map((staff) => <tr key={staff.id} className="hover:bg-gray-50">
            <td className="px-5 py-3"><div className="flex items-center gap-3"><NameAvatar name={staff.name} /><div className="min-w-0"><p className="whitespace-nowrap font-medium text-gray-900">{staff.name}{staff.id === user?.id && <span className="ml-1.5 font-normal text-gray-500">(you)</span>}</p><p className="whitespace-nowrap text-xs text-gray-500">{staff.username}{staff.staff_code ? " · " + staff.staff_code : ""}</p></div></div></td>
            <td className="whitespace-nowrap px-5 py-3 text-gray-700">{staff.department?.name ?? <span className="text-gray-400">Unassigned</span>}</td>
            <td className="px-5 py-3">{staff.roles.length ? <ul className="flex min-w-[10rem] flex-wrap gap-1.5">{staff.roles.map((role) => <li key={role.code} className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{role.name}</li>)}</ul> : <span className="text-gray-400">No roles</span>}</td>
            <td className="px-5 py-3"><AccountStatus active={staff.is_active} /></td>
            <td className="px-5 py-3"><div className="flex gap-2">
              <button type="button" disabled={busy || loading || !options} className={adminRowAction} aria-label={"Edit " + staff.username} onClick={() => openEditor(staff)}><Pencil className="h-3.5 w-3.5" aria-hidden />Edit</button>
              {canReset && staff.is_active && staff.id !== user?.id && <button type="button" disabled={busy || loading} className={adminRowAction} aria-label={"Reset password for " + staff.username} onClick={() => openReset(staff)}><KeyRound className="h-3.5 w-3.5" aria-hidden />Reset password</button>}
            </div></td>
          </tr>)}</tbody>
        </table></div> : <EmptyState title="No staff found">{search ? "No staff match this search." : "Create the first staff account to get started."}</EmptyState>}
        <PageFooter label="Staff pages" summary={result.meta.total + " staff account" + (result.meta.total === 1 ? "" : "s")} page={result.meta.current_page} lastPage={result.meta.last_page} disabled={loading || busy} onPage={setPage} />
      </div>}
    </section>

    {editing !== null && options && <AdminModal open size="lg" guard={dirty || uncertain} closeDisabled={busy} onClose={closePanels}
      title={editing === "new" ? "Create staff account" : "Edit " + editing.name}
      description={editing === "new" ? "They set their own password with a one-use code after the account is created." : editing.username}>
      <form onSubmit={(event) => void save(event)} className={modalForm}>
        <ModalBody>
          <fieldset disabled={busy || uncertain} className="grid gap-4 sm:grid-cols-2">
            {editing === "new" && <label className="text-sm font-medium text-gray-700">Username<input autoComplete="off" required minLength={3} maxLength={64} pattern="[a-z0-9][a-z0-9._\-]*" title="Lowercase letters, numbers, dots, underscores and hyphens" placeholder="e.g. a.obi" className={control} value={draft.username} onChange={(e) => field("username", e.target.value)} /></label>}
            {textFields.map(([key, label]) => <label key={key} className="text-sm font-medium text-gray-700">{label}<input
              type={key === "email" ? "email" : "text"} required={key === "first_name" || key === "last_name"}
              maxLength={key === "email" ? 255 : 64} className={control} value={draft[key] ?? ""}
              onChange={(e) => field(key, e.target.value || (key === "first_name" || key === "last_name" ? "" : null))}
            /></label>)}
            <label className="text-sm font-medium text-gray-700">Department<select aria-label="Department" disabled={self} className={control} value={draft.department_id ?? ""} onChange={(e) => setDepartment(e.target.value ? Number(e.target.value) : null)}><option value="">Unassigned</option>{options.departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label>
            <label className="text-sm font-medium text-gray-700">Job title<select aria-label="Job title" disabled={self || draft.department_id === null} className={control} value={title?.code ?? ""} onChange={(e) => setTitle(e.target.value)}>
              <option value="">{draft.department_id === null ? "Select a department first" : "No job title"}</option>
              {departmentTitles(options, draft.department_id).map((role) => <option key={role.code} value={role.code} disabled={!role.assignable && role.code !== title?.code}>{role.title} — {accessLabel(options.roles, role)}</option>)}
            </select><span className="mt-1 block text-xs font-normal text-gray-500">Choosing a title updates the access below. Changing department clears the title and its access.</span></label>
          </fieldset>
          <fieldset disabled={busy || self || uncertain}>
            <legend className="text-sm font-medium text-gray-700">Access</legend>
            <p className="mt-1 text-xs text-gray-500">Choose only what this staff member needs. With no access they can sign in but cannot open any module.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{accessRoles(options).map((role) => <label key={role.code} className={"flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm " + (draft.role_codes.includes(role.code) ? "border-[#573FD1]/40 bg-indigo-50" : "border-gray-200") + (role.assignable && !self ? " cursor-pointer" : " text-gray-500")}>
              <input type="checkbox" className="h-4 w-4 accent-[#573FD1]" disabled={!role.assignable} checked={draft.role_codes.includes(role.code)} onChange={(e) => field("role_codes", e.target.checked ? [...draft.role_codes, role.code] : draft.role_codes.filter((code) => code !== role.code))} />
              <span>{role.title}{!role.assignable && " (restricted)"}</span>
            </label>)}</div>
          </fieldset>
          <label className="flex items-center gap-2.5 text-sm font-medium text-gray-700"><input type="checkbox" className="h-4 w-4 accent-[#573FD1]" disabled={busy || self || uncertain} checked={draft.is_active} onChange={(e) => field("is_active", e.target.checked)} />Account active</label>
          {self && <p className="text-sm text-gray-500">Another administrator must change your roles, department or active status.</p>}
          <div className="space-y-3 rounded-lg bg-gray-50 p-4">
            <label className="block max-w-sm text-sm font-medium text-gray-700">Your current password<input type="password" autoComplete="current-password" required disabled={busy} className={control} value={draft.current_password} onChange={(e) => field("current_password", e.target.value)} /></label>
            <p className="text-xs text-gray-500">Confirms it is you.{editing !== "new" && " Changing access signs this staff member out, and saving cancels any unused reset code."}</p>
          </div>
        </ModalBody>
        {(formError || uncertain) && <div className="shrink-0 space-y-3 px-6 pb-4">
          {formError && <Notice tone="error">{formError}</Notice>}
          {uncertain && <Notice tone="warning">The save may already have completed. Retry this unchanged form to confirm it, or cancel and check the staff list before making another change.</Notice>}
        </div>}
        <ModalFooter>
          <button type="button" disabled={busy} className={secondary} onClick={closePanels}>Cancel</button>
          <button className={primary} disabled={busy}>{busy ? "Saving..." : uncertain ? "Retry save" : editing === "new" ? "Create account" : "Save changes"}</button>
        </ModalFooter>
      </form>
    </AdminModal>}

    {resetTarget && <AdminModal open guard={!!resetResult || resetUncertain || !!resetPassword} closeDisabled={busy} onClose={closePanels}
      title={resetResult ? "Reset code for " + resetTarget.name : created ? "Account created for " + resetTarget.name : "Reset password for " + resetTarget.name}
      description={resetResult ? "Shown only once. Copy it before closing this window." : created ? "Next, issue a one-use code so they can set their first password. You can also do this later." : resetTarget.username}>
      {resetResult ? <>
        <ModalBody>
          <div>
            <label htmlFor="reset-code" className="block text-sm font-medium text-gray-700">One-use reset code</label>
            <div className="mt-1 flex gap-2">
              <input id="reset-code" readOnly value={resetResult.code} className={cn(control, "mt-0 font-mono")} onFocus={(e) => e.target.select()} />
              <button type="button" className={secondary} onClick={() => void copyCode(resetResult.code)}>{copied ? <Check className="h-4 w-4 text-green-700" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}{copied ? "Copied" : "Copy"}</button>
            </div>
          </div>
          <p className="text-sm text-gray-600">Give this code privately to the verified staff member. It works once and expires {new Date(resetResult.expires).toLocaleString()}.</p>
          <p className="text-sm text-gray-600">They enter username <strong>{resetTarget.username}</strong> and this code at <strong className="break-all">{window.location.origin}/forgot-password</strong>.</p>
        </ModalBody>
        <ModalFooter><button type="button" className={primary} onClick={closePanels}>Done</button></ModalFooter>
      </> : <form className={modalForm} onSubmit={(event) => void issue(event)}>
        <ModalBody>
          {formError && <Notice tone="error">{formError}</Notice>}
          {resetUncertain && <Notice tone="warning">The code may already have been issued. Check the previous issuance before requesting a replacement. A saved code cannot be shown again.</Notice>}
          <p className="text-sm text-gray-600">Check their identity using the hospital procedure first. The code lasts 15 minutes and replaces any earlier code. The staff member chooses their own password.</p>
          <label className="flex items-center gap-2.5 text-sm font-medium text-gray-700"><input required type="checkbox" className="h-4 w-4 accent-[#573FD1]" disabled={busy || resetUncertain} checked={verified} onChange={(e) => setVerified(e.target.checked)} />I have verified this staff member's identity.</label>
          <label className="block text-sm font-medium text-gray-700">Your current password<input required disabled={busy} type="password" autoComplete="current-password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} className={control} /></label>
        </ModalBody>
        <ModalFooter>
          <button type="button" disabled={busy} className={secondary} onClick={closePanels}>{created ? "Do this later" : "Cancel"}</button>
          <button className={primary} disabled={busy || !verified}>{busy ? "Issuing..." : resetUncertain ? "Check previous issuance" : "Issue reset code"}</button>
        </ModalFooter>
      </form>}
    </AdminModal>}
  </div>;
}
