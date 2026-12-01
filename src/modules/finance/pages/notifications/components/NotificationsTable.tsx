import { BellPlus } from "lucide-react";
import type {
  NotificationBadgeType,
  NotificationRecord,
} from "../data/mockNotificationRecords";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  records: NotificationRecord[];
  currentPage: number;
  pageSize: number;
  onDelete: (id: number) => void;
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

// ─── Trash icon ───────────────────────────────────────────────────────────────

/**
 * Design spec: gray trash icon button, no border, no background.
 * Matches the ACTION column in the image exactly.
 */
const TrashButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
    aria-label="Delete notification"
  >
    <svg
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  </button>
);

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationsTable = ({
  records,
  currentPage,
  pageSize,
  onDelete,
}: Props) => {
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

                  {/* Action — trash icon */}
                  <td className="px-3 py-3.5">
                    <TrashButton onClick={() => onDelete(rec.id)} />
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
