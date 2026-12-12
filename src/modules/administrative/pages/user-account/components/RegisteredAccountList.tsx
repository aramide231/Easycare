import { useMemo, useRef, useState } from "react";
import type { AccountRecord } from "../data/mockAccountRecords";
import { listStaff, type ManagedStaff } from "@/api/staff";
import { usePatientLoad } from "@/components/patient/patientWorkspace";
import AccountSearchBar from "./AccountSearchBar";
import AccountDepartmentFilter from "./AccountDepartmentFilter";
import AccountDateFilter, { type ReportsDateRange } from "./AccountDateFilter";
import AccountExportMenu from "./AccountExportMenu";
import AccountTable from "./AccountTable";
import AccountPagination from "./AccountPagination";

const PAGE_SIZE = 9;
const dayInLagos = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" });
const displayDate = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", day: "2-digit", month: "short", year: "numeric" });
const displayTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit", hour12: true });

async function loadRegisteredStaff(signal: AbortSignal) {
  const staff: ManagedStaff[] = [];
  for (let page = 1; ; page++) {
    const result = await listStaff("", page, signal);
    if (result.meta.current_page !== page || !Number.isSafeInteger(result.meta.last_page)) throw new Error("Unable to load accounts.");
    staff.push(...result.data);
    if (page >= result.meta.last_page) return staff;
  }
}

function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function accountRecord(staff: ManagedStaff): AccountRecord {
  const created = new Date(staff.created_at);
  return { id: String(staff.id), date: displayDate.format(created), time: displayTime.format(created),
    surname: staff.last_name, firstName: staff.first_name, email: staff.email ?? "", gender: "",
    department: staff.department?.name ?? "Unassigned", role: staff.roles.map(({ name }) => name).join(", "),
    state: "", country: "", phone: "", username: staff.username };
}

export default function RegisteredAccountList() {
  const tableRef = useRef<HTMLTableElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [dateRange, setDateRange] = useState<ReportsDateRange | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const staff = usePatientLoad("onboarding-registered-staff", loadRegisteredStaff);
  const departments = ["All Departments", ...new Set(staff.data?.map(({ department }) => department?.name ?? "Unassigned"))];

  // Filtering

  const filteredRecords = useMemo(() => {
    let records = staff.data ?? [];

    if (department !== "All Departments") {
      records = records.filter((r) => (r.department?.name ?? "Unassigned") === department);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      records = records.filter(
        (r) =>
          r.name.toLowerCase().includes(term) ||
          r.email?.toLowerCase().includes(term) ||
          r.username.toLowerCase().includes(term),
      );
    }

    if (dateRange) {
      const start = localDay(dateRange.startDate);
      const end = localDay(dateRange.endDate);
      records = records.filter(({ created_at }) => {
        const day = dayInLagos.format(new Date(created_at));
        return day >= start && day <= end;
      });
    }
    return records.map(accountRecord);
  }, [staff.data, searchTerm, department, dateRange]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));

  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredRecords.slice(start, start + PAGE_SIZE);
  }, [filteredRecords, currentPage]);

  function handleDepartmentChange(dept: string) {
    setDepartment(dept);
    setCurrentPage(1);
  }

  function handleSearchChange(value: string) {
    setSearchTerm(value);
    setCurrentPage(1);
  }

  function handleDateChange(range: ReportsDateRange | null) {
    setDateRange(range);
    setCurrentPage(1);
  }

  // Render

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* Header row */}
      <div className="mb-5 flex flex-wrap items-center gap-3 border-b pb-4 border-gray-300">
        <h2 className="shrink-0 text-base font-semibold text-gray-900">
          Registered Account
        </h2>

        <div className="min-w-[200px] flex-1">
          <AccountSearchBar value={searchTerm} onChange={handleSearchChange} />
        </div>

        <div className="flex items-center gap-3">
          <AccountDepartmentFilter
            value={department}
            onChange={handleDepartmentChange}
            departments={departments}
          />
          <AccountDateFilter value={dateRange} onChange={handleDateChange} />
          <AccountExportMenu tableRef={tableRef} />
        </div>
      </div>

      {/* Table */}
      {staff.loading ? <p role="status">Loading accounts…</p> : staff.error ? <p role="alert">{staff.error} <button type="button" className="text-primary underline" onClick={staff.reload}>Try again</button></p> : <AccountTable
        records={paginatedRecords}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
        tableRef={tableRef}
      />}

      {/* Pagination */}
      <AccountPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
