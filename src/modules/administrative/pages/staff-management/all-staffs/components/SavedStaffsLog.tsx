import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { listStaff, listStaffDirectory, STAFF_PAGE_SIZE, type DirectoryPage, type DirectoryStaff, type ManagedStaff } from "@/api/staff";
import { hospitalTime } from "@/api/visits";
import { AccountStatus, AdminModal, DetailList, ModalBody, ModalFooter, adminPrimary, adminSecondary } from "@/components/admin/adminUi";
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
          setPage(1);
        }}>
          <h2 className="shrink-0 text-lg font-semibold text-gray-900">Staff Directory</h2>
          <StaffSearchBar value={search} onChange={setSearch} placeholder="Search by name or username" />
          <button className={adminSecondary}>Search</button>
        </form>
        {records.length > 0 && <ExportButton reportTitle="Staff Directory" tableRef={tableRef} />}
      </div>
      <LoadState {...staff} />
      {staff.data && <>
        <StaffTable
          saved
          records={records.map((record) => ({
            id: String(record.id), dp: "", name: record.name,
            department: record.department?.name ?? "—",
            role: ("roles" in record ? record.roles.map((role) => role.name).join(", ") : "") || "—",
            tel: "", email: ("email" in record ? record.email : null) ?? "—", active: record.is_active,
          }))}
          currentPage={staff.data.meta.current_page}
          pageSize={STAFF_PAGE_SIZE}
          tableRef={tableRef}
          onDetails={(record) => setSelectedId(Number(record.id))}
        />
        <TablePagination currentPage={staff.data.meta.current_page} totalPages={staff.data.meta.last_page}
          onPageChange={setPage} className="mt-4" />
      </>}
      {selected && <AdminModal open onClose={() => setSelectedId(null)} title={selected.name} description="Staff details">
        <ModalBody>
          <DetailList items={[
            { label: "Username", value: selected.username },
            { label: "Staff code", value: selected.staff_code ?? "—" },
            { label: "Department", value: selected.department?.name ?? "Unassigned" },
            ...("roles" in selected ? [
              { label: "Roles", value: selected.roles.map((role) => role.name).join(", ") || "No roles" },
              { label: "Email", value: selected.email ?? "—" },
              { label: "Last sign-in", value: selected.last_login_at ? hospitalTime(selected.last_login_at) : "Never" },
            ] : []),
            { label: "Account status", value: <AccountStatus active={selected.is_active} /> },
          ]} />
        </ModalBody>
        <ModalFooter>
          <button type="button" className={adminSecondary} onClick={() => setSelectedId(null)}>Close</button>
          {canManage && <Link className={adminPrimary} to={"/admin/users?" + new URLSearchParams({ q: selected.username })}>Manage account</Link>}
        </ModalFooter>
      </AdminModal>}
    </div>
  );
}
