import { BellPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type {
  NotificationBadgeType,
  NotificationRecord,
} from "../data/mockNotificationRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: NotificationRecord[];
  currentPage: number;
  pageSize: number;
};

// ─── Badge ────────────────────────────────────────────────────────────────────

/**
 * Design spec — outlined pills, no fill background (same as Payment History /
 * Pre-Authorization pages):
 *   COMPANY → purple border + text (#573FD1)
 *   PRIVATE → blue border + text
 *   STAFF   → gray border + text
 *   HMO     → amber/orange border + text
 */
const badgeStyles: Record<NotificationBadgeType, string> = {
  COMPANY: "border border-[#573FD1] text-[#573FD1]",
  PRIVATE: "border border-blue-500 text-blue-600",
  STAFF: "border border-gray-500 text-gray-600",
  HMO: "border border-amber-500 text-amber-600",
};

const TypeBadge = ({ type }: { type: NotificationBadgeType }) => (
  <span
    className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${badgeStyles[type]}`}
  >
    {type}
  </span>
);

// ─── View Claims button ────────────────────────────────────────────────────────

/**
 * Green outlined button with a light green background, rounded-md.
 * Navigates to the claims processor page for the notification's record.
 */
const ViewClaimsButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-md border border-green-600 bg-green-100 px-4 py-1.5 text-sm font-medium text-green-700 transition hover:bg-green-200"
  >
    View Claims
  </button>
);

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationsTable = ({ records, currentPage, pageSize }: Props) => {
  const navigate = useNavigate();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        {/* ── Header ──────────────────────────────────────────────────── */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              SN
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Incoming / Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Name
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Time of Request
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Patient Type
            </th>
            <th className="px-3 py-3 text-xs font-semibold uppercase tracking-wide text-[#A5A5A5]">
              Sender's Name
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
                  {/* SN */}
                  <td className="px-3 py-3.5 font-medium text-gray-900">
                    {sn}
                  </td>

                  {/* Incoming / Type — badge */}
                  <td className="px-3 py-3.5">
                    <TypeBadge type={rec.incomingType} />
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

                  {/* Time of Request — two-line */}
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

                  {/* Patient Type — badge */}
                  <td className="px-3 py-3.5">
                    <TypeBadge type={rec.patientType} />
                  </td>

                  {/* Sender's Name */}
                  <td className="px-3 py-3.5 text-gray-800">
                    {rec.senderName}
                  </td>

                  {/* Action — View Claims */}
                  <td className="px-3 py-3.5">
                    <ViewClaimsButton
                      onClick={() => navigate("/finance/claims-processor")}
                    />
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={7}>
                <div className="flex flex-1 items-center justify-center py-24">
                  <div className="flex flex-col items-center gap-4 text-center">
                    {/* Purple circle with BellPlus icon */}
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#573FD1]">
                      <BellPlus
                        className="h-10 w-10 text-white"
                        strokeWidth={2}
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <h2 className="text-2xl font-bold text-gray-900">
                        No Notification Yet
                      </h2>
                      <p className="text-sm leading-relaxed text-gray-500">
                        You don't have any notifications yet,
                        <br />
                        Check back later.
                      </p>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default NotificationsTable;
