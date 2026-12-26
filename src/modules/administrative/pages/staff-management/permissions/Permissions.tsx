import { useState } from "react";
import { IS_DEMO } from "@/config/dataSource";
import { getAccessCatalog, listDepartments } from "@/api/staff";
import { EmptyState, PageHeader, adminCard, adminTh } from "@/components/admin/adminUi";
import { LoadState, useLoad } from "@/components/visits/visitWorkspace";
import StaffSearchBar from "../all-staffs/components/StaffSearchBar";
import PermissionsPreview from "./Permissions.preview";

async function loadCatalog(signal?: AbortSignal) {
  // Department names are a label only, so the page still works for staff who cannot read the directory.
  const [catalog, departments] = await Promise.all([
    getAccessCatalog(signal), listDepartments("", 1, signal).then(({ data }) => data, () => []),
  ]);
  return { ...catalog.data, departments: new Map(departments.map(({ code, name }) => [code, name])) };
}

export default function Permissions() {
  return IS_DEMO ? <PermissionsPreview /> : <SavedPermissions />;
}

function SavedPermissions() {
  const catalog = useLoad("staff-access-catalog", loadCatalog);
  const [tab, setTab] = useState<"roles" | "titles">("roles");
  const [search, setSearch] = useState("");
  const all = catalog.data?.roles ?? [];
  const roles = all.filter(({ type }) => type !== "title");
  const accessNames = new Map(roles.map(({ code, title }) => [code, title]));
  const names = new Map(catalog.data?.permissions.map(({ code, name }) => [code, name]));
  const permissionNames = (codes: string[]) => codes.map((code) => names.get(code) ?? code);
  const titles = all.filter(({ type }) => type === "title").map((role) => ({
    code: role.code, title: role.title,
    department: catalog.data?.departments.get(role.department ?? "") ?? role.department ?? "",
    access: [role.access && (accessNames.get(role.access) ?? role.access), ...permissionNames(role.permissions)].filter(Boolean).join(", "),
  })).sort((a, b) => a.department.localeCompare(b.department) || a.title.localeCompare(b.title));
  const term = search.trim().toLowerCase();
  const matches = (...values: string[]) => !term || values.some((value) => value.toLowerCase().includes(term));
  const shownRoles = roles.filter((role) => matches(role.name, ...permissionNames(role.permissions)));
  const shownTitles = titles.filter((role) => matches(role.title, role.department, role.access));
  const shown = tab === "roles" ? shownRoles.length : shownTitles.length;

  return <section>
    <PageHeader title="Roles & Permissions" description="Access roles decide which pages staff can open. A job title gives the access role shown beside it." />
    <LoadState {...catalog} />
    {catalog.data && <div className={adminCard}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4">
        <div role="group" aria-label="Show" className="flex gap-1 rounded-lg bg-gray-100 p-1">
          {([["roles", "Access roles", roles.length], ["titles", "Job titles", titles.length]] as const).map(([value, name, count]) =>
            <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}
              className={"rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#573FD1] " + (tab === value ? "bg-white text-[#573FD1] shadow-sm" : "text-gray-600 hover:text-gray-900")}>{name} ({count})</button>)}
        </div>
        <StaffSearchBar value={search} onChange={setSearch} placeholder={tab === "roles" ? "Search role or permission" : "Search job title, department or access"} />
      </div>
      {shown === 0 ? <EmptyState title="Nothing found">{term ? "Try a different search." : undefined}</EmptyState> : <div className="overflow-x-auto">
        {tab === "roles" ? <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50"><tr>
            <th scope="col" className={adminTh}>Role</th>
            <th scope="col" className={adminTh}>Permissions</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {shownRoles.map((role) => <tr key={role.code}>
              <th scope="row" className="whitespace-nowrap px-5 py-3 align-top font-medium text-gray-900">{role.name}</th>
              <td className="px-5 py-3">
                {role.permissions.length ? <ul className="flex flex-wrap gap-1.5">
                  {role.permissions.map((code) => <li key={code} title={code} className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-700">{names.get(code) ?? code}</li>)}
                </ul> : <span className="text-gray-400">No permissions</span>}
              </td>
            </tr>)}
          </tbody>
        </table> : <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50"><tr>
            <th scope="col" className={adminTh}>Job title</th>
            <th scope="col" className={adminTh}>Department</th>
            <th scope="col" className={adminTh}>Access</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-100">
            {shownTitles.map((role) => <tr key={role.code}>
              <th scope="row" className="px-5 py-3 font-medium text-gray-900">{role.title}</th>
              <td className="px-5 py-3 text-gray-700">{role.department}</td>
              <td className="px-5 py-3 text-gray-700">{role.access || <span className="text-gray-400">No access yet</span>}</td>
            </tr>)}
          </tbody>
        </table>}
      </div>}
    </div>}
  </section>;
}
