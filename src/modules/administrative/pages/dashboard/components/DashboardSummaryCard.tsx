import type { ReactNode } from "react";
import purpleWave from "@frontdesk/assets/purple-wave.png";
import orangeWave from "@frontdesk/assets/orange-wave.png";

// ─── Props ────────────────────────────────────────────────────────────────────

type Variant = "dark" | "notification";

type Props = {
  title: string;
  subtitle: string;
  icon: ReactNode;
  variant: Variant;
  onClick?: () => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Dashboard summary card matching the design image:
 *
 * "dark"         → navy background (#0F1D40), white text, purple-wave overlay
 * "notification" → light-orange tinted background, orange border, orange-wave overlay
 */
const DashboardSummaryCard = ({
  title,
  subtitle,
  icon,
  variant,
  onClick,
}: Props) => {
  const isNotification = variant === "notification";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex min-h-[105px] w-full items-center gap-4 overflow-hidden rounded-xl px-6 py-4 text-left shadow-sm transition-transform duration-200 hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#573FD1] focus-visible:ring-offset-2 ${
        isNotification
          ? "border-2 border-[#FA7401] bg-[#FFF7ED]"
          : "bg-[#0F1D40]"
      }`}
    >
      {/* Icon circle */}
      <div
        className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
          isNotification ? "bg-orange-100" : "bg-white/15"
        }`}
      >
        {icon}
      </div>

      {/* Title + subtitle */}
      <div className="relative z-10 min-w-0 flex-1">
        <h3
          className={`text-base font-semibold leading-tight tracking-wide ${
            isNotification ? "text-gray-900" : "text-white"
          }`}
        >
          {title}
        </h3>
        <p
          className={`mt-1 text-sm font-medium ${
            isNotification ? "text-gray-600" : "text-white/90"
          }`}
        >
          {subtitle}
        </p>
      </div>

      {/* Decorative wave pattern — right-aligned, full card height */}
      <img
        src={isNotification ? orangeWave : purpleWave}
        alt=""
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 h-full w-auto object-cover"
      />
    </button>
  );
};

export default DashboardSummaryCard;
