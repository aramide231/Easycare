import { useMemo, useRef, useState } from "react";
import { MOCK_ACCOUNT_RECORDS } from "../data/mockAccountRecords";
import AccountSearchBar from "./AccountSearchBar";
import AccountDepartmentFilter from "./AccountDepartmentFilter";
import AccountDateFilter, { type ReportsDateRange } from "./AccountDateFilter";
import AccountExportMenu from "./AccountExportMenu";
import AccountTable from "./AccountTable";
import AccountPagination from "./AccountPagination";

const PAGE_SIZE = 9;
const DISPLAY_TOTAL_PAGES = 70;

export default function RegisteredAccountList() {
  const tableRef = useRef<HTMLTableElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [dateRange, setDateRange] = useState<ReportsDateRange | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Filtering

  const filteredRecords = useMemo(() => {
    let records = MOCK_ACCOUNT_RECORDS;

    if (department !== "All Departments") {
      records = records.filter((r) => r.department === department);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      records = records.filter(
        (r) =>
          r.surname.toLowerCase().includes(term) ||
          r.firstName.toLowerCase().includes(term) ||
          r.email.toLowerCase().includes(term) ||
          r.username.toLowerCase().includes(term),
      );
    }

    return records;
  }, [searchTerm, department]);

  const isFiltered =
    searchTerm.trim() !== "" ||
    department !== "All Departments" ||
    dateRange !== null;

  const totalPages = isFiltered
    ? Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE))
    : DISPLAY_TOTAL_PAGES;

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
          />
          <AccountDateFilter value={dateRange} onChange={handleDateChange} />
          <AccountExportMenu tableRef={tableRef} />
        </div>
      </div>

      {/* Table */}
      <AccountTable
        records={paginatedRecords}
        currentPage={currentPage}
        pageSize={PAGE_SIZE}
        tableRef={tableRef}
      />

      {/* Pagination */}
      <AccountPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}
