import { IS_DEMO } from "@/config/dataSource";
import { useRef, useState } from "react";
import { listDepartments, STAFF_PAGE_SIZE } from "@/api/staff";
import { HOSPITAL_TIMEZONE } from "@/api/visits";
import { LoadState, useLoad } from "@/components/visits/visitWorkspace";
import ExportButton from "@finance/shared/ExportButton";
import TablePagination from "@administrative/shared/components/TablePagination";
import { adminSecondary } from "@/components/admin/adminUi";
import DepartmentsPreview from "./Departments.preview";
import DepartmentTable from "./components/DepartmentTable";
import StaffSearchBar from "../all-staffs/components/StaffSearchBar";

export default function Departments() {
  return IS_DEMO ? <DepartmentsPreview /> : <SavedDepartments />;
}

function SavedDepartments() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const tableRef = useRef<HTMLTableElement>(null);
  const departments = useLoad(JSON.stringify(["departments", query, page]), (signal) => listDepartments(query, page, signal));

  return <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-6 py-4">
      <form className="flex min-w-0 flex-1 flex-wrap items-center gap-3" onSubmit={(event) => {
        event.preventDefault();
        setQuery(search.trim().slice(0, 100));
        setPage(1);
      }}>
        <h2 className="shrink-0 text-base font-semibold text-gray-800">Departments</h2>
        <StaffSearchBar value={search} onChange={setSearch} placeholder="Search by department name or code" />
        <button className={adminSecondary}>Search</button>
      </form>
      {!!departments.data?.data.length && <ExportButton reportTitle="Department Report" tableRef={tableRef} />}
    </div>
    <div className="px-6"><LoadState {...departments} /></div>
    {departments.data && <>
      <div className="overflow-x-auto">
        <DepartmentTable saved currentPage={departments.data.meta.current_page} pageSize={STAFF_PAGE_SIZE}
          tableRef={tableRef} records={departments.data.data.map((department) => {
            const date = department.created_at ? new Date(department.created_at) : null;
            return {
              id: String(department.id), department: department.name, code: department.code,
              date: date?.toLocaleDateString("en-NG", { timeZone: HOSPITAL_TIMEZONE }) ?? "—",
              time: date?.toLocaleTimeString("en-NG", { timeZone: HOSPITAL_TIMEZONE, hour: "numeric", minute: "2-digit" }) ?? "",
            };
          })} />
      </div>
      <TablePagination className="px-4 py-3" currentPage={departments.data.meta.current_page}
        totalPages={departments.data.meta.last_page} onPageChange={setPage} />
    </>}
  </div>;
}
