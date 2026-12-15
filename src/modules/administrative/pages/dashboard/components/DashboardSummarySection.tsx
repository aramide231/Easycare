import { useAuth } from "@/context/AuthContext";
import { getTimeGreeting } from "@/lib/dateTime";
import { FaUserCheck, FaUsers, FaBell } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import DashboardSummaryCard from "./DashboardSummaryCard";

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  visitationCount?: number;
  staffCount?: number;
  notificationCount?: number;
  saved?: boolean;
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
  saved = false,
}: Props) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const greeting = getTimeGreeting();
  const displayName = user?.fullName || "Administrative";
  const permissions = user?.permissions ?? [];
  const canSeeVisits = !saved || (permissions.includes("patients.view") && permissions.includes("encounters.view"));
  const canSeeStaff = !saved || ["staff.manage", "staff.view_any", "staff.view_department"].some((permission) => permissions.includes(permission));
  const canSeeNotifications = !saved || permissions.includes("notifications.view");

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
        {canSeeVisits && <DashboardSummaryCard
          title={saved ? "Visits" : "Patients for Visitation"}
          subtitle={visitationCount === undefined ? "—" : `${visitationCount} ${saved ? "visits" : "patients"}`}
          icon={<FaUserCheck size={24} className="text-white" />}
          variant="dark"
          onClick={() => navigate(saved ? "/visits" : "/administrative/visitation-logs")}
        />}

        {/* Card 2: Staffs */}
        {canSeeStaff && <DashboardSummaryCard
          title={saved ? "Staff accounts" : "Staffs"}
          subtitle={staffCount === undefined ? "—" : `${staffCount} ${saved ? "accounts" : "staffs"}`}
          icon={<FaUsers size={24} className="text-white" />}
          variant="dark"
          onClick={() => navigate(saved ? "/administrative/all-staffs" : "/administrative/active-staffs")}
        />}

        {/* Card 3: Notifications */}
        {canSeeNotifications && <DashboardSummaryCard
          title="Notifications"
          subtitle={notificationCount === undefined ? "—" : `${notificationCount} ${saved ? "unread" : "messages"}`}
          icon={<FaBell size={22} className="text-[#FA7401]" />}
          variant="notification"
          onClick={() => navigate("/administrative/notifications")}
        />}
      </div>
    </div>
  );
};

export default DashboardSummarySection;
