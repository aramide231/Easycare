import { Link } from "react-router-dom";
import { listStaff, listStaffDirectory } from "@/api/staff";
import { hospitalTime, listVisits } from "@/api/visits";
import { notificationSummary } from "@/api/notifications";
import { LoadState, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import DashboardSummarySection from "./components/DashboardSummarySection";
import DashboardCalendar from "./components/DashboardCalendar";

export default function SavedDashboard() {
  const { user } = useAuth();
  const permissions = user?.permissions ?? [];
  const canManage = permissions.includes("staff.manage");
  const canSeeStaff = canManage || permissions.includes("staff.view_any") || permissions.includes("staff.view_department");
  const canSeeVisits = permissions.includes("patients.view") && permissions.includes("encounters.view");
  const canSeeNotifications = permissions.includes("notifications.view");
  const visits = useLoad("admin-recent-visits", (signal) => listVisits({ per_page: 9 }, false, signal), canSeeVisits);
  const staff = useLoad("admin-staff-count:" + canManage, (signal) =>
    canManage ? listStaff("", 1, signal, 1) : listStaffDirectory("", 1, signal, 1), canSeeStaff);
  const notifications = useLoad("admin-notification-summary", notificationSummary, canSeeNotifications);

  return <div className="flex flex-col gap-6 xl:flex-row">
    <div className="min-w-0 flex-1">
      <DashboardSummarySection saved visitationCount={visits.data?.meta.total}
        staffCount={staff.data?.meta.total} notificationCount={notifications.data?.data.unread_count} />
      {staff.error && <LoadState {...staff} />}
      {notifications.error && <LoadState {...notifications} />}
      {canSeeVisits && <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Patient Logs</h2>
          <Link className="text-sm text-[#573FD1] underline" to="/visits">View all visits</Link>
        </div>
        <div className="px-6"><LoadState {...visits} /></div>
        {visits.data && <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead><tr className="border-y bg-gray-50 text-xs uppercase text-gray-500">
              <th className="px-6 py-3" scope="col">Patient</th>
              <th className="px-4 py-3" scope="col">Arrival</th>
              <th className="px-4 py-3" scope="col">Visit type</th>
              <th className="px-4 py-3" scope="col">Assigned staff</th>
            </tr></thead>
            <tbody className="divide-y">
              {visits.data.data.map((visit) => <tr key={visit.id}>
                <td className="px-6 py-3">
                  <Link className="font-medium text-[#573FD1] underline" to={"/visits/" + visit.id}>
                    {visit.patient.first_name} {visit.patient.last_name}
                  </Link><p className="text-xs text-gray-500">{visit.patient.mrn}</p>
                </td>
                <td className="px-4 py-3">{hospitalTime(visit.opened_at)}</td>
                <td className="px-4 py-3">{visit.visit_type.replace(/_/g, " ")}</td>
                <td className="px-4 py-3">{visit.current_assignment?.doctor_name || "—"}</td>
              </tr>)}
              {!visits.data.data.length && <tr><td colSpan={4} className="px-6 py-6 text-gray-500">No visits found.</td></tr>}
            </tbody>
          </table>
        </div>}
      </section>}
    </div>
    <div className="w-full shrink-0 xl:w-[17.5rem]"><DashboardCalendar /></div>
  </div>;
}
