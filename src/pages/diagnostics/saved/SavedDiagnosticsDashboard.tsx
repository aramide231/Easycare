import { Link, useNavigate } from "react-router-dom";
import { FaBell, FaClipboardList, FaImage } from "react-icons/fa";
import { investigationQueue } from "@/api/investigations";
import { notificationSummary } from "@/api/notifications";
import { LoadState, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { getTimeGreeting } from "@/lib/dateTime";
import DashboardSummaryCard from "@/pages/doctor/dashboard/components/DashboardSummaryCard";
import { SavedDiagnosticsList } from "./InvestigationLists";
import { canViewInvestigations, type DiagnosticsModule } from "./diagnosticWorkspace";

export default function SavedDiagnosticsDashboard({ module }: { module: DiagnosticsModule }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const permissions = user?.permissions ?? [];
  const canViewQueue = canViewInvestigations(permissions);
  const canViewNotifications = permissions.includes("notifications.view");
  const base = "/" + module;
  const queuePath = base + "/visitation-logs";
  const catalogPath = base + (module === "diagnostics" ? "/investigative-list" : "/investigations-list");
  const totals = useLoad("diagnostics-dashboard-queue", async (signal) => {
    const [lab, radiology] = await Promise.all([
      investigationQueue({ department: "laboratory", per_page: 1 }, signal),
      investigationQueue({ department: "radiology", per_page: 1 }, signal),
    ]);
    return { lab: lab.meta.total, radiology: radiology.meta.total };
  }, canViewQueue);
  const notifications = useLoad("diagnostics-notification-summary", notificationSummary, canViewNotifications);

  return <section className="space-y-5">
    <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">{getTimeGreeting()}, {user?.fullName || "Diagnostics"}</h1>
    <div className="grid gap-4 md:grid-cols-3">
      {canViewQueue && <>
        <DashboardSummaryCard title="Laboratory queue" subtitle={totals.data ? `${totals.data.lab} pending items` : "—"}
          icon={<FaClipboardList size={22} className="text-white" />} variant="dark" onClick={() => navigate(queuePath + "?department=laboratory")} />
        <DashboardSummaryCard title="Radiology queue" subtitle={totals.data ? `${totals.data.radiology} pending items` : "—"}
          icon={<FaImage size={22} className="text-white" />} variant="dark" onClick={() => navigate(queuePath + "?department=radiology")} />
      </>}
      {canViewNotifications && <DashboardSummaryCard title="Notifications"
        subtitle={notifications.data ? `${notifications.data.data.unread_count} unread` : "—"}
        icon={<FaBell size={22} className="text-[#FA7401]" />} variant="notification" onClick={() => navigate(base + "/notifications")} />}
    </div>
    {totals.error && <LoadState {...totals} />}
    {notifications.error && <LoadState {...notifications} />}
    <div className="flex flex-wrap gap-3">
      {canViewQueue && <Link className={secondary} to={base + "/request-logs"}>Request logs</Link>}
      {canViewQueue && permissions.includes("investigations.results.view") && <Link className={secondary} to={base + "/investigation-logs"}>Result logs</Link>}
      {permissions.includes("investigations.catalog.view") && <Link className={secondary} to={catalogPath}>Test catalog</Link>}
    </div>
    <SavedDiagnosticsList mode="queue" />
  </section>;
}
