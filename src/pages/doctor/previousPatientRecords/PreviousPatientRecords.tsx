import { useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { X, FileText } from "lucide-react";
import ExportButton from "@doctor-shared/components/ExportButton";
import LogSearchBar from "@doctor-shared/components/LogSearchBar";
import TablePagination from "@doctor-shared/components/TablePagination";
import { getTotalPages } from "@doctor-shared/lib/pagination";
import ReportDateRangeFilter from "@/pages/doctor/reports/components/ReportDateRangeFilter";
import PatientSummaryCard from "./components/PatientSummaryCard";
import {
  getMedicalHistoryForPatient,
  resolvePreviousPatient,
  type MedicalHistoryEntry,
  type PreviousPatientSummary,
} from "./data/medicalHistorySeed";

const PAGE_SIZE = 50;

const PreviousPatientRecords = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { patientId } = useParams();
  const tableRef = useRef<HTMLTableElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<MedicalHistoryEntry | null>(null);

  const patient = resolvePreviousPatient(
    location.state?.patient as PreviousPatientSummary | undefined,
    patientId
  );

  const historyRows = useMemo(
    () => getMedicalHistoryForPatient(patient.patientId),
    [patient.patientId]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return historyRows;

    return historyRows.filter(
      (row) =>
        row.date.toLowerCase().includes(q) ||
        row.time.toLowerCase().includes(q) ||
        row.consultationType.toLowerCase().includes(q)
    );
  }, [historyRows, searchTerm]);

  const totalPages = getTotalPages(filtered.length, PAGE_SIZE);
  const start = (currentPage - 1) * PAGE_SIZE;
  const paginatedRows = filtered.slice(start, start + PAGE_SIZE);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const basePath = location.pathname.startsWith("/nurse") ? "/nurse" : "/doctor";

  const handleViewRecord = (row: MedicalHistoryEntry) => {
    navigate(`${basePath}/patient-profile/${patient.patientId}`, {
      state: {
        patient,
        consultationRecord: row,
      },
    });
  };

  return (
    <div className="flex min-h-0 w-full flex-col gap-4 lg:flex-row lg:items-start">
      <PatientSummaryCard patient={patient} />

      <div className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <h1 className="shrink-0 text-xl font-bold text-gray-800">
              Prev. Medical History
            </h1>
            <LogSearchBar
              placeholder="Search with date or consultation type"
              value={searchTerm}
              onChange={handleSearchChange}
              className="sm:max-w-md"
            />
          </div>

          <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
            <ReportDateRangeFilter />
            <ExportButton
              reportTitle="Prev. Medical History"
              tableRef={tableRef}
            />
          </div>
        </div>

        <div className="overflow-x-auto border-t border-gray-200 pt-4">
          <table ref={tableRef} className="min-w-full text-left text-sm">
            <thead className="border-b border-[#D4D4D4] text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-2 font-medium">S/N</th>
                <th className="px-4 py-2 font-medium">DATE</th>
                <th className="px-4 py-2 font-medium">CONSULTATION TYPE</th>
                <th className="px-4 py-2 text-center font-medium">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, index) => (
                  <tr key={row.id} className="border-b border-[#D4D4D4]">
                    <td className="px-4 py-3">{start + index + 1}</td>
                    <td className="px-4 py-3">
                      <div>{row.date}</div>
                      <div className="text-xs text-gray-500">{row.time}</div>
                    </td>
                    <td className="px-4 py-3">{row.consultationType}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(row)}
                        className="inline-flex items-center justify-center rounded-md border border-[#22C55E] bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-[#16A34A] transition hover:bg-emerald-100 shadow-xs"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="bg-gray-50 py-12 text-center text-sm text-gray-500"
                  >
                    {searchTerm
                      ? `No results found for "${searchTerm}"`
                      : "No previous medical history found for this patient."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {filtered.length > 0 && (
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>

      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-[#573FD1]">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                Consultation Details
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                {patient.firstName} {patient.lastName} ({patient.patientId})
              </p>

              <div className="my-5 w-full rounded-xl border border-gray-200 bg-gray-50 p-4 text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Consultation Type
                </span>
                <p className="mt-1 text-base font-bold text-[#573FD1]">
                  {selectedRecord.consultationType}
                </p>
                <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-600">
                  <span>
                    <strong className="text-gray-700">Date:</strong> {selectedRecord.date}
                  </span>
                  <span>
                    <strong className="text-gray-700">Time:</strong> {selectedRecord.time}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="w-full rounded-lg bg-[#573FD1] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#4a35b8]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreviousPatientRecords;
