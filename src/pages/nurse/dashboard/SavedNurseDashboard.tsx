import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBell, FaProcedures, FaUserCheck } from "react-icons/fa";
import { listAdmissions } from "@/api/admissions";
import { notificationSummary } from "@/api/notifications";
import { hospitalTime, listVisits } from "@/api/visits";
import { LoadState, Pager, Status, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { formatCalendarDay, getTimeGreeting } from "@/lib/dateTime";
import CustomCalendar, { type DashboardDateRange } from "./components/calendar";
import DashboardSummaryCard from "./components/DashboardSummaryCard";

export default function SavedNurseDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const permissions = user?.permissions ?? [];
  const canViewVisits = permissions.includes("patients.view") && permissions.includes("encounters.view");
  const canViewAdmissions = canViewVisits && permissions.includes("admissions.view");
  const canViewNotifications = permissions.includes("notifications.view");
  const [range, setRange] = useState<DashboardDateRange>();
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const filters = { page, per_page: 9, care_setting: "OPD",
    from_date: range && formatCalendarDay(range.startDate), to_date: range && formatCalendarDay(range.endDate) };
  const visits = useLoad(JSON.stringify(["nurse-outpatients", filters]), (signal) => listVisits(filters, true, signal), canViewVisits);
  const admissions = useLoad("nurse-active-admissions", async (signal) => {
    const [admitted, authorized] = await Promise.all([
      listAdmissions({ status: "admitted", per_page: 1 }, signal),
      listAdmissions({ status: "discharge_authorized", per_page: 1 }, signal),
    ]);
    return admitted.meta.total + authorized.meta.total;
  }, canViewAdmissions);
  const notifications = useLoad("nurse-notification-summary", notificationSummary, canViewNotifications);
  const selected = visits.data?.data.find((visit) => visit.id === selectedId);
  const unread = notifications.data?.data.unread_count;

  function changeRange(next?: DashboardDateRange) {
    setRange(next);
    setPage(1);
    setSelectedId(null);
  }

  return <div className="flex flex-col gap-6 xl:flex-row">
    <div className="min-w-0 flex-[3]" data-search-panel-region>
      <h1 className="px-4 pt-4 text-2xl font-semibold">{getTimeGreeting()}, {user?.fullName?.trim() || "Nurse"}</h1>
      <div className="grid gap-4 p-4 md:grid-cols-3">
        {canViewVisits && <DashboardSummaryCard title="Outpatient visits" subtitle={visits.data ? `${visits.data.meta.total} active visits` : "—"}
          icon={<FaUserCheck size={22} />} variant="dark" onClick={visits.reload} />}
        {canViewAdmissions && <DashboardSummaryCard title="Inpatient admissions" subtitle={admissions.data === null ? "—" : `${admissions.data} active admissions`}
          icon={<FaProcedures size={22} />} variant="dark" onClick={() => navigate("/nurse/admission")} />}
        {canViewNotifications && <DashboardSummaryCard title="Notifications" subtitle={unread === undefined ? "—" : `${unread} unread`}
          icon={<FaBell size={22} />} variant="notification" onClick={() => navigate("/nurse/notifications")} />}
      </div>
      {admissions.error && <LoadState {...admissions} />}
      {notifications.error && <LoadState {...notifications} />}
      {canViewVisits ? <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <h2 className="text-lg font-semibold">Outpatient log</h2>
          <div className="flex items-center gap-3">
            {range && <button type="button" className="text-sm underline" onClick={() => changeRange()}>Clear dates</button>}
            <Link to="/visits" className="text-sm text-[#573FD1] underline">View all visits</Link>
          </div>
        </div>
        <div className="px-6"><LoadState {...visits} /></div>
        {visits.data && <>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-y bg-gray-50 text-xs uppercase text-gray-500"><tr>
                <th scope="col" className="px-6 py-3">Patient</th><th scope="col" className="px-4 py-3">Arrival</th>
                <th scope="col" className="px-4 py-3">Visit status</th><th scope="col" className="px-4 py-3">Action</th>
              </tr></thead>
              <tbody className="divide-y">
                {visits.data.data.map((visit) => <tr key={visit.id} className={visit.id === selectedId ? "bg-violet-50" : undefined}>
                  <td className="px-6 py-3">
                    <button type="button" className="text-left font-medium text-[#573FD1] underline" onClick={() => setSelectedId(visit.id)}>
                      {visit.patient.first_name} {visit.patient.last_name}
                    </button>
                    <p className="text-xs text-slate-500">{visit.patient.mrn}</p>
                  </td>
                  <td className="px-4 py-3">{hospitalTime(visit.opened_at)}</td>
                  <td className="px-4 py-3"><Status value={visit.queue ?? visit.status} /></td>
                  <td className="px-4 py-3"><Link className="text-[#573FD1] underline" to={`/visits/${visit.id}`}>Open visit</Link></td>
                </tr>)}
                {!visits.data.data.length && <tr><td colSpan={4} className="px-6 py-6 text-gray-500">No active outpatient visits match these dates.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="px-6 pb-4"><Pager meta={visits.data.meta} onPage={(next) => { setSelectedId(null); setPage(next); }} /></div>
        </>}
      </section> : <p role="status" className="px-4 text-sm text-slate-600">Your account needs patient and visit access to view the outpatient log.</p>}
    </div>
    {canViewVisits && <aside className="flex w-full max-w-[17.5rem] flex-col gap-4">
      <CustomCalendar key={range ? "filtered" : "unfiltered"} value={range} onChange={changeRange} className="w-full shrink-0" />
      <div className="rounded-xl border bg-white p-4 shadow-sm">
        {selected ? <>
          <h2 className="font-semibold">{selected.patient.first_name} {selected.patient.last_name}</h2>
          <p className="mb-3 text-sm text-slate-600">{selected.patient.mrn}</p>
          <Link className={secondary} to={`/patients/${selected.patient_id}`}>View patient profile</Link>
        </> : <p className="text-sm text-slate-600">Select a patient from the log to view their details.</p>}
      </div>
    </aside>}
  </div>;
}
