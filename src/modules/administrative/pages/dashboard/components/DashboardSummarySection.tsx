import { useAuth } from "@/context/AuthContext";
import { getTimeGreeting } from "@/lib/dateTime";
import { FaUserCheck, FaUsers, FaBell } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import DashboardSummaryCard from "./DashboardSummaryCard";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  visitationCount: number;
  staffCount: number;
  notificationCount: number;
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Top section of admin dashboard:
 * 1. Greeting: "Good Afternoon, John Doe" + subtitle
 * 2. Three cards: Patients for Visitation, Staffs, Notifications
 */
const DashboardSummarySection = ({
  visitationCount,
  staffCount,
  notificationCount,
}: Props) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const greeting = getTimeGreeting();
  const displayName = user?.fullName || "Administrative";

  return (
    <div className="mb-6 space-y-4">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          {greeting}, {displayName}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Have A Wonderful Day At Work.
        </p>
      </div>

      {/* Three Cards — matching the design screenshot */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Patients for Visitation */}
        <DashboardSummaryCard
          title="Patients for Visitation"
          subtitle={`${visitationCount} patients`}
          icon={<FaUserCheck size={24} className="text-white" />}
          variant="dark"
          onClick={() => navigate("/administrative/visitation-logs")}
        />

        {/* Card 2: Staffs */}
        <DashboardSummaryCard
          title="Staffs"
          subtitle={`${staffCount} staffs`}
          icon={<FaUsers size={24} className="text-white" />}
          variant="dark"
          onClick={() => navigate("/administrative/active-staffs")}
        />

        {/* Card 3: Notifications */}
        <DashboardSummaryCard
          title="Notifications"
          subtitle={`${notificationCount} messages`}
          icon={<FaBell size={22} className="text-[#FA7401]" />}
          variant="notification"
          onClick={() => navigate("/administrative/notifications")}
        />
      </div>
    </div>
  );
};

export default DashboardSummarySection;
