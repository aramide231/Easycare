import type { RefObject } from "react";
import type { ClaimsProcessorRecord } from "../data/mockClaimsProcessorRecords";
import { getClaimsPatientTypeBadgeClass } from "../lib/claimsPatientTypeStyles";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: ClaimsProcessorRecord[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── Component ────────────────────────────────────────────────────────────────

const ClaimsProcessorTable = ({
  records,
  currentPage,
  pageSize,
  tableRef,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full min-w-[1000px] text-left text-sm"
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              S/N
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Name | ID | Phone No
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Date | Time
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Gender
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Age
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Patient Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Treatment Guide
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Action
            </th>
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {records.length > 0 ? (
            records.map((rec, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;
              const isFirstOnFirstPage = sn === 1;

              return (
                <tr
                  key={rec.id}
                  className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    isFirstOnFirstPage ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  {/* S/N */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Name | ID | Phone */}
                  <td className="px-3 py-3.5">
                    <div className="font-medium text-gray-900">
                      {rec.patientName}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {rec.patientId} | {rec.phoneNumber}
                    </div>
                  </td>

                  {/* Date | Time */}
                  <td className="px-3 py-3.5">
                    <div className="text-gray-900">{formatDate(rec.date)}</div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {rec.time}
                    </div>
                  </td>

                  {/* Gender */}
                  <td className="px-3 py-3.5 text-gray-800">{rec.gender}</td>

                  {/* Age */}
                  <td className="px-3 py-3.5 text-gray-900">{rec.age}</td>

                  {/* Patient Type badge */}
                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${getClaimsPatientTypeBadgeClass(rec.patientType)}`}
                    >
                      {rec.patientType}
                    </span>
                  </td>

                  {/* Treatment Guide */}
                  <td className="px-3 py-3.5 text-gray-800">
                    {rec.treatmentGuide}
                  </td>

                  {/* Action — View button */}
                  <td className="px-3 py-3.5">
                    <button
                      type="button"
                      className="rounded border border-green-500 bg-white px-3 py-0.5 text-xs font-semibold text-green-600 transition hover:bg-green-50"
                    >
                      View
                    </button>
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={8}
                className="py-16 text-center text-sm text-gray-400"
              >
                No records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ClaimsProcessorTable;
