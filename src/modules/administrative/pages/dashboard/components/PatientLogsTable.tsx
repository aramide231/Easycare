import { useState, useEffect, useRef, useMemo } from "react";
import { Search } from "lucide-react";
import TablePagination from "@/pages/nurse/shared/components/TablePagination";
import { getTotalPages } from "@/pages/nurse/shared/lib/pagination";
import type { DashboardPatient } from "../data/types";

// ─── Pagination ───────────────────────────────────────────────────────────────

const PAGE_SIZE = 8;

// ─── Badge helpers ────────────────────────────────────────────────────────────

function getPatientTypeClass(type: string): string {
  switch (type) {
    case "PRIVATE":
      return "border border-[#103488] bg-[#E7EBF3] text-[#103488]";
    case "HMO":
      return "border border-[#FA7401] bg-orange-50 text-[#FA7401]";
    case "COMPANY":
      return "border border-[#573FD1] bg-purple-50 text-[#573FD1]";
    case "STAFF":
      return "border border-gray-400 bg-gray-100 text-gray-600";
    default:
      return "border border-gray-300 bg-gray-100 text-gray-600";
  }
}

function getVisitTypeClass(type: string): string {
  switch (type) {
    case "GEN. CONSULT":
      return "border border-[#573FD1] bg-indigo-50 text-[#573FD1]";
    case "ANTE. NATAL":
      return "border border-green-600 bg-green-50 text-green-700";
    case "POST NATAL":
      return "border border-gray-400 bg-gray-50 text-gray-600";
    case "PROCEDURE":
      return "border border-[#FA7401] bg-orange-50 text-[#FA7401]";
    default:
      return "border border-gray-300 bg-gray-100 text-gray-600";
  }
}

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  patients: DashboardPatient[];
  selectedPatientId: number | null;
  onSelectPatient: (patient: DashboardPatient) => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

const PatientLogsTable = ({
  patients,
  selectedPatientId,
  onSelectPatient,
}: Props) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // ── Filter ────────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.patientId.toLowerCase().includes(q) ||
        p.phoneNumber.toLowerCase().includes(q) ||
        p.regNo.toLowerCase().includes(q),
    );
  }, [patients, searchTerm]);

  // Reset to page 1 on search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = getTotalPages(filtered.length, PAGE_SIZE);

  // Clamp current page when total shrinks
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header row */}
      <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:gap-4">
        <h2 className="shrink-0 text-lg font-semibold text-gray-900">
          Patient Logs
        </h2>

        {/* Search */}
        <div className="flex w-full max-w-sm items-center rounded-lg border border-[#D4D4D4] bg-white">
          <Search
            className="ml-3 h-4 w-4 shrink-0 text-gray-400"
            strokeWidth={2}
            aria-hidden
          />
          <span
            className="mx-3 h-4 w-px shrink-0 bg-[#D4D4D4]"
            aria-hidden
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search with recipient name, ID or phone number"
            className="min-w-0 flex-1 border-0 bg-transparent py-2 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border-t border-gray-100">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-[#D4D4D4]">
              {[
                "S/N",
                "REG. NAME",
                "LAST SEEN",
                "GENDER",
                "AGE",
                "PATIENT TYPE",
                "VISIT TYPE",
                "STAFF NAME",
              ].map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginated.length > 0 ? (
              paginated.map((patient, rowIdx) => {
                const isSelected = selectedPatientId === patient.id;
                const rowNum = (currentPage - 1) * PAGE_SIZE + rowIdx + 1;

                return (
                  <tr
                    key={patient.id}
                    onClick={() => onSelectPatient(patient)}
                    className={`cursor-pointer border-b border-[#D4D4D4] last:border-0 transition-colors ${
                      isSelected
                        ? "bg-purple-50"
                        : "bg-white hover:bg-gray-50"
                    }`}
                  >
                    {/* S/N */}
                    <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                      {rowNum}
                    </td>

                    {/* REG. NAME */}
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{patient.name}</p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {patient.regNo}
                      </p>
                    </td>

                    {/* LAST SEEN */}
                    <td className="px-4 py-3">
                      <p className="whitespace-nowrap text-gray-700">
                        {patient.lastSeen}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {patient.time}
                      </p>
                    </td>

                    {/* GENDER */}
                    <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                      {patient.gender}
                    </td>

                    {/* AGE */}
                    <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                      {patient.age}
                    </td>

                    {/* PATIENT TYPE */}
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getPatientTypeClass(
                          patient.patientType,
                        )}`}
                      >
                        {patient.patientType}
                      </span>
                    </td>

                    {/* VISIT TYPE */}
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getVisitTypeClass(
                          patient.visitType,
                        )}`}
                      >
                        {patient.visitType}
                      </span>
                    </td>

                    {/* STAFF NAME */}
                    <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                      {patient.staffName}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-sm text-gray-500"
                >
                  No patients found{searchTerm ? ` for "${searchTerm}"` : ""}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3">
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default PatientLogsTable;
