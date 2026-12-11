import { useMemo, useRef, useState } from "react";
import { getCurrentMonthRange } from "@/lib/dateTime";
import ExportButton from "@hmo/shared/HmoExportButton";
import HmoReportsDateFilter, {
  type HmoDateRange,
} from "@hmo/shared/components/HmoReportsDateFilter";
import { HMO_PAGE_SIZE } from "@hmo/pages/shared/lib/pagination";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import LogSearchBar from "@hmo/shared/components/LogSearchBar";
import TablePagination from "@hmo/shared/components/TablePagination";
import { getPatientTypeClass } from "@hmo/pages/shared/lib/patientTypeStyles";
import {
  buildMockHmoAdmissionLogRecords,
  parseHmoAdmissionLogDate,
} from "../data/mockHmoAdmissionLogRecords";

const AdmissionLogsLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);
  const allRecords = useMemo(() => buildMockHmoAdmissionLogRecords(), []);
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<HmoDateRange | null>(() =>
    getCurrentMonthRange(),
  );

  const filteredRecords = useMemo(() => {
    if (!dateRange) return allRecords;
    const q = search.toLowerCase().trim();
    const rangeStart = new Date(dateRange.startDate);
    rangeStart.setHours(0, 0, 0, 0);
    const rangeEnd = new Date(dateRange.endDate);
    rangeEnd.setHours(23, 59, 59, 999);

    return allRecords.filter((record) => {
      const recordDate = parseHmoAdmissionLogDate(record.dateOfAdmission);
      const inRange = recordDate >= rangeStart && recordDate <= rangeEnd;
      const matchesSearch =
        !q ||
        record.name.toLowerCase().includes(q) ||
        record.patientId.toLowerCase().includes(q) ||
        record.phoneNumber.includes(q) ||
        record.ward.toLowerCase().includes(q) ||
        record.patientType.toLowerCase().includes(q) ||
        record.admittedBy.toLowerCase().includes(q);

      return inRange && matchesSearch;
    });
  }, [allRecords, search, dateRange]);

  const { currentPage, setCurrentPage, totalPages, paginatedItems, pageSize } =
    usePaginatedList(filteredRecords, HMO_PAGE_SIZE);

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <h1 className="shrink-0 text-xl font-bold whitespace-nowrap text-gray-800">
            Admission Logs
          </h1>
          <LogSearchBar
            placeholder="Search with Surname, Patient ID or Phone number"
            value={search}
            onChange={(value) => {
              setSearch(value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <HmoReportsDateFilter
            value={dateRange}
            onChange={(range) => {
              setDateRange(range);
              setCurrentPage(1);
            }}
          />
          <ExportButton reportTitle="Admission Logs" tableRef={tableRef} />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table
          ref={tableRef}
          className="w-full min-w-[1000px] text-left text-sm"
        >
          <thead className="border-b border-[#D4D4D4] text-xs font-medium uppercase tracking-wide text-[#A5A5A5]">
            <tr>
              <th className="px-4 py-2">SN</th>
              <th className="px-4 py-2">PATIENT NAME</th>
              <th className="px-4 py-2">GENDER</th>
              <th className="px-4 py-2">PATIENT TYPE</th>
              <th className="px-4 py-2">AGE</th>
              <th className="px-4 py-2">DATE OF ADM.</th>
              <th className="px-4 py-2">WARD</th>
              <th className="px-4 py-2">ADMITTED BY</th>
            </tr>
          </thead>
          <tbody>
            {paginatedItems.length > 0 ? (
              paginatedItems.map((record, index) => (
                <tr
                  key={record.id}
                  className="border-b border-[#D4D4D4] bg-white transition hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {(currentPage - 1) * pageSize + index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">
                      {record.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {record.patientId} | {record.phoneNumber}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-800">{record.gender}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md px-2 py-1 text-xs font-medium ${getPatientTypeClass(record.patientType)}`}
                    >
                      {record.patientType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-800">{record.age}</td>
                  <td className="px-4 py-3">
                    <div className="text-gray-900">
                      {record.dateOfAdmission}
                    </div>
                    <div className="text-xs text-gray-500">
                      {record.timeOfAdmission}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-800">{record.ward}</td>
                  <td className="px-4 py-3 text-gray-800">
                    {record.admittedBy}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-sm text-gray-500"
                >
                  No admission records found for the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        className="mt-4 border-[#D4D4D4]"
      />
    </div>
  );
};

export default AdmissionLogsLog;
