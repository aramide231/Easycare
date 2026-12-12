import { FaBell } from "react-icons/fa";
import notificationPattern from "@finance/assets/image/dashboard-card-pattern-notification.png";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  notificationCount?: number;
  onClick?: () => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Shared notification card used on both the Revenue and Expenditure dashboard
 * pages. Sized and styled to match the doctor dashboard notification card:
 * single-row layout, p-5 padding, 96px min height, 24px icon inside a padded
 * circle, and the decorative pattern pinned to the bottom-right corner.
 */
const FinanceNotificationCard = ({ notificationCount = 0, onClick }: Props) => {
  return (
    <div
      onClick={onClick}
      className={`relative flex min-h-[96px] w-1/3 min-w-0 flex-1 items-center justify-between overflow-hidden rounded-lg border border-[#FA7401] bg-gradient-to-br from-[#FFF5EE] via-white to-white p-5 text-left shadow-md transition hover:brightness-105 ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      {/* Bell icon inside orange circle */}
      <div className="relative z-10 flex min-w-0 items-center gap-3.5">
        <div className="shrink-0 rounded-full bg-orange-100 p-3">
          <FaBell size={24} className="text-[#FA7401]" />
        </div>

        {/* Text block */}
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold leading-snug text-gray-900">
            Notifications
          </h3>
          <p className="mt-0.5 truncate text-sm text-gray-600">
            {notificationCount === 0
              ? "No new notification"
              : `${notificationCount} new notification${notificationCount === 1 ? "" : "s"}`}
          </p>
        </div>
      </div>

      <img
        src={notificationPattern}
        alt=""
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 h-16 w-auto max-w-[42%] object-contain object-bottom-right"
      />
    </div>
  );
};

export default FinanceNotificationCard;
