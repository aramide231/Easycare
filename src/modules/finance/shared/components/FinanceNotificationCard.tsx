import { FaSun } from "react-icons/fa";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  notificationCount?: number;
  onClick?: () => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Shared notification card used on both the Revenue and Expenditure dashboard
 * pages. Matches the design exactly:
 *
 *  ┌─────────────────────────────────────────┐  ← border-2 border-[#FA7401]
 *  │  ◉  Notifications                        │  ← orange sun icon in circle
 *  │     No new notification                  │  ← gray subtitle
 *  └─────────────────────────────────────────┘
 *
 * White background, orange border, sun icon inside an orange-100 circle,
 * bold "Notifications" title, gray count subtitle.
 */
const FinanceNotificationCard = ({
  notificationCount = 0,
  onClick,
}: Props) => {
  return (
    <div
      onClick={onClick}
      className={`relative flex min-w-0 flex-1 cursor-pointer items-center gap-3 overflow-hidden rounded-xl border-2 border-[#FA7401] bg-white px-6 py-5 shadow-sm transition-transform duration-200 hover:scale-[1.02] ${
        onClick ? "cursor-pointer" : ""
      }`}
    >
      {/* Sun/burst icon inside orange circle */}
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100">
        <FaSun size={20} className="text-[#FA7401]" />
      </div>

      {/* Text block */}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-gray-900">Notifications</p>
        <p className="text-xs text-gray-500">
          {notificationCount === 0
            ? "No new notification"
            : `${notificationCount} new notification${notificationCount === 1 ? "" : "s"}`}
        </p>
      </div>
    </div>
  );
};

export default FinanceNotificationCard;
