import type { RefObject } from "react";
import type {
  PreAuthorizationLogRecord,
  PreAuthPxType,
  PreAuthType,
} from "../data/mockPreAuthorizationLogRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: PreAuthorizationLogRecord[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
};

// ─── PX-TYPE badge ────────────────────────────────────────────────────────────

/**
 * Design spec — outlined pills, no fill:
 *   PRIVATE  → purple border + text (#573FD1)
 *   STAFF    → gray border + text
 *   HMO      → amber/orange border + text
 *   COMPANY  → blue border + text
 */
const pxTypeBadgeStyles: Record<PreAuthPxType, string> = {
  PRIVATE: "border border-[#573FD1] text-[#573FD1]",
  STAFF:   "border border-gray-500 text-gray-600",
  HMO:     "border border-amber-500 text-amber-600",
  COMPANY: "border border-blue-500 text-blue-600",
};

const PxTypeBadge = ({ type }: { type: PreAuthPxType }) => (
  <span
    className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${pxTypeBadgeStyles[type]}`}
  >
    {type}
  </span>
);

// ─── PRE-AUTH TYPE pill ───────────────────────────────────────────────────────

/**
 * Design spec — colored dot + label text inside a lightly-tinted pill:
 *   Medication    → green dot  + green text  + green-50  bg
 *   Investigation → purple dot + purple text + purple-50 bg
 *   Procedure     → orange dot + orange text + orange-50 bg
 *   Immunization  → purple dot + purple text + purple-50 bg
 *   Consultation  → blue dot   + blue text   + blue-50   bg
 */
const preAuthTypeStyles: Record<
  PreAuthType,
  { dot: string; text: string; bg: string }
> = {
  Medication:    { dot: "bg-green-500",  text: "text-green-700",  bg: "bg-green-50"  },
  Investigation: { dot: "bg-purple-500", text: "text-purple-700", bg: "bg-purple-50" },
  Procedure:     { dot: "bg-orange-500", text: "text-orange-700", bg: "bg-orange-50" },
  Immunization:  { dot: "bg-purple-500", text: "text-purple-700", bg: "bg-purple-50" },
  Consultation:  { dot: "bg-blue-500",   text: "text-blue-700",   bg: "bg-blue-50"   },
};

const PreAuthTypePill = ({ type }: { type: PreAuthType }) => {
  const s = preAuthTypeStyles[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.bg} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${s.dot}`} aria-hidden />
      {type}
    </span>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

const PreAuthorizationLogsTable = ({
  records,
  currentPage,
  pageSize,
  tableRef,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full min-w-[950px] text-left text-sm"
      >
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              S/N
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Name
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Date | Time
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Px-Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              HMO Name
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Pre-Auth Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Pre-Audit Code
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Staff
            </th>
          </tr>
        </thead>

        {/* ── Body ────────────────────────────────────────────────────── */}
        <tbody>
          {records.length > 0 ? (
            records.map((rec, index) => {
              const sn = (currentPage - 1) * pageSize + index + 1;
              const isFirst = index === 0 && currentPage === 1;

              return (
                <tr
                  key={rec.id}
                  className={`border-b border-[#D4D4D4] transition hover:bg-gray-50 ${
                    isFirst ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  {/* S/N */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Name — two-line */}
                  <td className="px-3 py-3.5">
                    <div className="font-medium text-gray-900">
                      {rec.patientName}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {rec.patientId} | {rec.phoneNumber}
                    </div>
                  </td>

                  {/* Date | Time — two-line */}
                  <td className="px-3 py-3.5">
                    <div className="text-gray-900">
                      {new Date(rec.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {rec.time}
                    </div>
                  </td>

                  {/* Px-Type — outlined badge */}
                  <td className="px-3 py-3.5">
                    <PxTypeBadge type={rec.pxType} />
                  </td>

                  {/* HMO Name — plain text */}
                  <td className="px-3 py-3.5 text-gray-900">
                    {rec.hmoName}
                  </td>

                  {/* Pre-Auth Type — colored dot + tinted pill */}
                  <td className="px-3 py-3.5">
                    <PreAuthTypePill type={rec.preAuthType} />
                  </td>

                  {/* Pre-Audit Code — plain uppercase */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {rec.preAuditCode}
                  </td>

                  {/* Staff */}
                  <td className="px-3 py-3.5 text-gray-800">
                    {rec.staff}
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

export default PreAuthorizationLogsTable;
