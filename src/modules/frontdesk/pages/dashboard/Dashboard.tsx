import { IS_DEMO } from "@/config/dataSource";
import { Link } from "react-router-dom";
import { notificationSummary } from "@/api/notifications";
import { secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import PreviewComponent from "./Dashboard.preview";
import PatientRegistry from "@/pages/patients/PatientRegistry";

function FrontdeskDashboard() {
  const { user } = useAuth();
  const canViewNotifications = user?.permissions?.includes("notifications.view") ?? false;
  const summary = useLoad("frontdesk-notification-summary", notificationSummary, canViewNotifications);
  const unread = summary.data?.data.unread_count;
  return <div className="space-y-4 px-4 py-4 sm:px-8">
    {canViewNotifications && <div className="flex justify-end">
      <Link to="/frontdesk/notifications" className={secondary}>Notifications{Number.isSafeInteger(unread) ? ` (${unread} unread)` : ""}</Link>
    </div>}
    <PatientRegistry />
  </div>;
}

export default function MergedComponent() {
  return IS_DEMO ? <PreviewComponent /> : <FrontdeskDashboard />;
}
