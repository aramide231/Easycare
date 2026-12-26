import { IS_DEMO } from "@/config/dataSource";
import { getAccessCatalog, listDepartments } from "@/api/staff";
import { LoadState, useLoad } from "@/components/visits/visitWorkspace";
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
  const all = catalog.data?.roles ?? [];
  const roles = all.filter(({ type }) => type !== "title");
  const titles = all.filter(({ type }) => type === "title");
  const accessNames = new Map(roles.map(({ code, title }) => [code, title]));
  const names = new Map(catalog.data?.permissions.map(({ code, name }) => [code, name]));
  return <section className="mt-6 rounded-lg border border-gray-300 bg-white px-6 py-4">
    <h1 className="inline-block rounded-l rounded-tr-xl bg-[#573FD1] py-1 pl-4 pr-20 text-xs font-semibold uppercase tracking-wide text-white">Roles &amp; permission</h1>
    <div className="mb-4 border border-[#573FD1]" />
    <LoadState {...catalog} />
    {catalog.data && <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead><tr className="border-b text-xs uppercase text-gray-500">
          <th scope="col" className="px-4 py-3">Role</th>
          <th scope="col" className="px-4 py-3">Permissions</th>
        </tr></thead>
        <tbody className="divide-y divide-gray-200">
          {roles.map((role) => <tr key={role.code}>
            <th scope="row" className="whitespace-nowrap px-4 py-4 align-top font-medium">{role.name}</th>
            <td className="px-4 py-4">
              {role.permissions.length ? <ul className="flex flex-wrap gap-2">
                {role.permissions.map((code) => <li key={code} title={code} className="rounded bg-gray-100 px-2 py-1">{names.get(code) ?? code}</li>)}
              </ul> : "No permissions"}
            </td>
          </tr>)}
          {roles.length === 0 && <tr><td colSpan={2} className="px-4 py-8 text-center text-gray-500">No roles found</td></tr>}
        </tbody>
      </table>
      {titles.length > 0 && <>
        <h2 className="mb-2 mt-8 text-sm font-semibold">Job titles</h2>
        <p className="mb-2 text-xs text-gray-500">A job title gives the access role shown beside it when it is assigned.</p>
        <table className="w-full border-collapse text-left text-sm">
          <thead><tr className="border-b text-xs uppercase text-gray-500">
            <th scope="col" className="px-4 py-3">Job title</th>
            <th scope="col" className="px-4 py-3">Department</th>
            <th scope="col" className="px-4 py-3">Access</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-200">
            {[...titles].sort((a, b) => (a.department ?? "").localeCompare(b.department ?? "") || a.title.localeCompare(b.title)).map((role) => <tr key={role.code}>
              <th scope="row" className="px-4 py-3 font-medium">{role.title}</th>
              <td className="px-4 py-3">{catalog.data?.departments.get(role.department ?? "") ?? role.department}</td>
              <td className="px-4 py-3">{[role.access && (accessNames.get(role.access) ?? role.access), ...role.permissions.map((code) => names.get(code) ?? code)].filter(Boolean).join(", ") || "No access yet"}</td>
            </tr>)}
          </tbody>
        </table>
      </>}
    </div>}
  </section>;
}
