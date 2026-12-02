import type {
  PaymentHistoryRecord,
  PaymentHistoryType,
} from "../../../data/mockPaymentHistoryData";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: PaymentHistoryRecord[];
  currentPage: number;
  pageSize: number;
  onView: (record: PaymentHistoryRecord) => void;
};

// ─── TYPE badge ───────────────────────────────────────────────────────────────

/**
 * Design spec:
 *   deposit → green dot + "Deposit"  — bg-green-50  text-green-600
 *   payment → red dot   + "Payment"  — bg-red-50    text-red-500
 *
 * Pill shape: rounded px-2.5 py-0.5 text-xs font-semibold
 */
const typeBadgeStyles: Record<
  PaymentHistoryType,
  { dot: string; text: string; bg: string; label: string }
> = {
  deposit: {
    dot: "bg-green-500",
    text: "text-green-600",
    bg: "bg-green-100",
    label: "Deposit",
  },
  payment: {
    dot: "bg-red-500",
    text: "text-red-500",
    bg: "bg-red-100",
    label: "Payment",
  },
};

const TypeBadge = ({ type }: { type: PaymentHistoryType }) => {
  const s = typeBadgeStyles[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold ${s.bg} ${s.text}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${s.dot}`}
        aria-hidden
      />
      {s.label}
    </span>
  );
};

// ─── VIEW button ──────────────────────────────────────────────────────────────

/**
 * Design spec: rounded border, green-600 border + text, white bg,
 * px-3 py-0.5, text-xs, font-semibold — same as other VIEW badges in the app.
 */
const ViewButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded border border-green-600 px-3 py-0.5 text-xs font-semibold text-green-600 bg-green-50 transition hover:bg-green-50"
  >
    View
  </button>
);

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Payment History table — columns: S/N | TYPE | DATE | TIME | REMARK | ACTION
 *
 * Row 1 (first row on page 1) gets bg-gray-50 highlight.
 * TYPE: colored pill (Deposit = green, Payment = red).
 * REMARK: "Successful" in bold green text.
 * ACTION: green "View" border button.
 */
const PaymentHistoryTable = ({
  records,
  currentPage,
  pageSize,
  onView,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              S/N
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Date | Time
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

                  {/* TYPE — colored pill */}
                  <td className="px-3 py-3.5">
                    <TypeBadge type={rec.type} />
                  </td>

                  {/* DATE | TIME — two-line */}
                  <td className="px-3 py-3.5">
                    <div className="text-gray-900">{rec.date}</div>
                    <div className="mt-0.5 text-xs text-gray-500">
                      {rec.time}
                    </div>
                  </td>

                  {/* REMARK — green bold */}
                  <td className="px-3 py-3.5 font-semibold text-green-600">
                    {rec.remark}
                  </td>

                  {/* ACTION — View button */}
                  <td className="px-3 py-3.5">
                    <ViewButton onClick={() => onView(rec)} />
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td
                colSpan={5}
                className="py-16 text-center text-sm text-gray-400"
              >
                No payment history found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentHistoryTable;
