import type { RefObject } from "react";
import type {
  PaymentHistoryLogRecord,
  PaymentPatientType,
  PaymentType,
} from "../data/mockPaymentHistoryLogRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: PaymentHistoryLogRecord[];
  currentPage: number;
  pageSize: number;
  tableRef: RefObject<HTMLTableElement | null>;
  onView: (record: PaymentHistoryLogRecord) => void;
};

// ─── Amount formatter ─────────────────────────────────────────────────────────

function formatAmount(amount: number): string {
  return `N ${new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

// ─── PATIENT TYPE badge ───────────────────────────────────────────────────────

const patientTypeBadgeStyles: Record<PaymentPatientType, string> = {
  PRIVATE: "border border-[#573FD1] text-[#573FD1]",
  STAFF: "border border-gray-500 text-gray-600",
  HMO: "border border-amber-500 text-amber-600",
  COMPANY: "border border-blue-500 text-blue-600",
};

const PatientTypeBadge = ({ type }: { type: PaymentPatientType }) => (
  <span
    className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${patientTypeBadgeStyles[type]}`}
  >
    {type}
  </span>
);

// ─── PAYMENT TYPE cell ────────────────────────────────────────────────────────

const paymentTypeStyles: Record<
  PaymentType,
  { dot: string; text: string; label: string }
> = {
  deposit: { dot: "bg-green-500", text: "text-green-600", label: "Deposit" },
  payment: { dot: "bg-red-500", text: "text-red-500", label: "Payment" },
};

const PaymentTypeCell = ({ type }: { type: PaymentType }) => {
  const s = paymentTypeStyles[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm font-medium ${s.text}`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${s.dot}`} aria-hidden />
      {s.label}
    </span>
  );
};

// ─── ACTION — View button ─────────────────────────────────────────────────────

const ViewButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded border border-green-600 px-3 py-0.5 text-xs font-semibold text-green-600 transition hover:bg-green-50"
  >
    View
  </button>
);

// ─── Component ────────────────────────────────────────────────────────────────

const PaymentHistoryLogsTable = ({
  records,
  currentPage,
  pageSize,
  tableRef,
  onView,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table ref={tableRef} className="w-full min-w-[900px] text-left text-sm">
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
              Amount
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Patient Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Payment Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Remark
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

                  {/* Amount */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {formatAmount(rec.amount)}
                  </td>

                  {/* Patient Type */}
                  <td className="px-3 py-3.5">
                    <PatientTypeBadge type={rec.patientType} />
                  </td>

                  {/* Payment Type */}
                  <td className="px-3 py-3.5">
                    <PaymentTypeCell type={rec.paymentType} />
                  </td>

                  {/* Remark */}
                  <td className="px-3 py-3.5 font-semibold text-green-600">
                    {rec.remark}
                  </td>

                  {/* Action */}
                  <td className="px-3 py-3.5">
                    <ViewButton onClick={() => onView(rec)} />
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

export default PaymentHistoryLogsTable;
