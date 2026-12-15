import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { listStaff, listStaffDirectory, STAFF_PAGE_SIZE, type DirectoryPage, type DirectoryStaff, type ManagedStaff } from "@/api/staff";
import { LoadState, useLoad } from "@/components/visits/visitWorkspace";
import ExportButton from "@/constant/ExportButton";
import { useAuth } from "@/context/AuthContext";
import TablePagination from "@administrative/shared/components/TablePagination";
import StaffSearchBar from "./StaffSearchBar";
import StaffTable from "./StaffTable";

export default function SavedStaffsLog() {
  const { user } = useAuth();
  const canManage = user?.permissions?.includes("staff.manage") ?? false;
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const staff = useLoad<DirectoryPage<DirectoryStaff | ManagedStaff>>(JSON.stringify(["staff", query, page, canManage]), (signal) =>
    canManage ? listStaff(query, page, signal) : listStaffDirectory(query, page, signal));
  const records = staff.data?.data ?? [];
  const selected = records.find((record) => record.id === selectedId);

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#D4D4D4] pb-4">
        <form className="flex min-w-0 flex-1 flex-wrap items-center gap-3" onSubmit={(event) => {
          event.preventDefault();
          setQuery(search.trim().slice(0, 100));
          setSelectedId(null);
          setPage(1);
        }}>
          <h2 className="shrink-0 text-lg font-semibold text-gray-900">Staffs List</h2>
          <StaffSearchBar value={search} onChange={setSearch} placeholder="Search by name or username" />
          <button className="rounded-lg border px-3 py-2 text-sm">Search</button>
        </form>
        {records.length > 0 && <ExportButton reportTitle="Staff Directory" tableRef={tableRef} />}
      </div>
      <LoadState {...staff} />
      {staff.data && <>
        <StaffTable
          records={records.map((record) => ({
            id: String(record.id), dp: "", name: record.name,
            department: record.department?.name ?? "—",
            role: ("roles" in record ? record.roles.map((role) => role.name).join(", ") : "") || "—",
            tel: "—", email: ("email" in record ? record.email : null) ?? "—",
          }))}
          currentPage={staff.data.meta.current_page}
          pageSize={STAFF_PAGE_SIZE}
          tableRef={tableRef}
          onDetails={(record) => setSelectedId(Number(record.id))}
        />
        <TablePagination currentPage={staff.data.meta.current_page} totalPages={staff.data.meta.last_page}
          onPageChange={(nextPage) => { setSelectedId(null); setPage(nextPage); }} className="mt-4" />
      </>}
      {selected && <section className="mt-4 rounded-lg border p-4 text-sm" aria-label="Staff details">
        <div className="flex justify-between gap-3">
          <h3 className="font-semibold">{selected.name}</h3>
          <button type="button" className="text-[#573FD1] underline" onClick={() => setSelectedId(null)}>Close</button>
        </div>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt>Username</dt><dd>{selected.username}</dd>
          <dt>Staff code</dt><dd>{selected.staff_code ?? "—"}</dd>
          <dt>Account status</dt><dd>{selected.is_active ? "Active" : "Inactive"}</dd>
        </dl>
        {canManage && <Link className="mt-3 inline-block text-[#573FD1] underline"
          to={"/admin/users?" + new URLSearchParams({ q: selected.username })}>Manage account</Link>}
      </section>}
    </div>
  );
}
