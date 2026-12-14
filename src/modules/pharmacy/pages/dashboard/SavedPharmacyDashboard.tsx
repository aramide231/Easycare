import { useState } from "react";
import { FaBell, FaHospitalUser, FaUserCheck } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { notificationSummary } from "@/api/notifications";
import { hospitalTime, listVisits } from "@/api/visits";
import { LoadState, Pager, Status, secondary, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { formatCalendarDay, getTimeGreeting } from "@/lib/dateTime";
import CustomCalendar, { type DashboardDateRange } from "@/pages/doctor/dashboard/components/calendar";
import DashboardSummaryCard from "@/pages/doctor/dashboard/components/DashboardSummaryCard";
import { PharmacyCard, PharmacyTable, tableCell } from "../components/PharmacyRecords";

export default function SavedPharmacyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const permissions = user?.permissions ?? [];
  const canViewVisits = permissions.includes("patients.view") && permissions.includes("encounters.view");
  const canViewMedication = canViewVisits && permissions.includes("prescriptions.view") && permissions.includes("medications.view");
  const canViewStock = permissions.includes("stock.view");
  const canViewNotifications = permissions.includes("notifications.view");
  const [range, setRange] = useState<DashboardDateRange>();
  const [setting, setSetting] = useState<"OPD" | "IPD" | "">("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const dates = { from_date: range && formatCalendarDay(range.startDate), to_date: range && formatCalendarDay(range.endDate) };
  const visits = useLoad(JSON.stringify(["pharmacy-queue", setting, page, dates]),
    (signal) => listVisits({ ...dates, care_setting: setting, page, per_page: 9 }, true, signal), canViewVisits);
  const totals = useLoad(JSON.stringify(["pharmacy-visit-totals", dates]), async (signal) => {
    const [outpatient, inpatient] = await Promise.all([
      listVisits({ ...dates, care_setting: "OPD", per_page: 1 }, true, signal),
      listVisits({ ...dates, care_setting: "IPD", per_page: 1 }, true, signal),
    ]);
    return { outpatient: outpatient.meta.total, inpatient: inpatient.meta.total };
  }, canViewVisits);
  const notifications = useLoad("pharmacy-notification-summary", notificationSummary, canViewNotifications);
  const selected = visits.data?.data.find((visit) => visit.id === selectedId);
  const unread = notifications.data?.data.unread_count;

  function changePage(next: number) {
    setPage(next);
    setSelectedId(null);
  }

  function changeRange(next?: DashboardDateRange) {
    setRange(next);
    changePage(1);
  }

  return <div className="flex flex-col gap-6 xl:flex-row">
    <div className="min-w-0 flex-[3]">
      <h1 className="px-4 py-3 text-2xl font-semibold">{getTimeGreeting()}, {user?.fullName || "Pharmacy"}</h1>
      <div className="grid gap-4 px-4 pb-4 md:grid-cols-3">
        {canViewVisits && <>
          <DashboardSummaryCard title="Outpatient visits" subtitle={totals.data ? `${totals.data.outpatient} active visits` : "—"}
            icon={<FaUserCheck size={22} className="text-white" />} variant="dark" onClick={() => { setSetting("OPD"); changePage(1); }} />
          <DashboardSummaryCard title="Inpatient visits" subtitle={totals.data ? `${totals.data.inpatient} active visits` : "—"}
            icon={<FaHospitalUser size={22} className="text-white" />} variant="dark" onClick={() => { setSetting("IPD"); changePage(1); }} />
        </>}
        {canViewNotifications && <DashboardSummaryCard title="Notifications" subtitle={unread === undefined ? "—" : `${unread} unread`}
          icon={<FaBell size={22} className="text-[#FA7401]" />} variant="notification" onClick={() => navigate("/pharmacy/notifications")} />}
      </div>
      <div className="mb-4 flex flex-wrap gap-3">
        {canViewStock && <>
          <Link className={secondary} to="/pharmacy/inventory">Inventory</Link>
          <Link className={secondary} to="/pharmacy/stock-expiry">Stock expiry</Link>
        </>}
        {canViewMedication && <Link className={secondary} to="/pharmacy/med-tracking">Medication tracking</Link>}
      </div>
      {totals.error && <LoadState {...totals} />}
      {notifications.error && <LoadState {...notifications} />}
      {canViewVisits && <PharmacyCard title="Patient log">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm">Care setting <select className={secondary} value={setting}
            onChange={(event) => { setSetting(event.target.value as typeof setting); changePage(1); }}>
            <option value="">All settings</option><option value="OPD">Outpatient</option><option value="IPD">Inpatient</option>
          </select></label>
          {range && <button type="button" className="text-sm underline" onClick={() => changeRange()}>Clear dates</button>}
        </div>
        <LoadState {...visits} />
        {visits.data && <>
          <PharmacyTable columns={["Patient", "Arrival (Africa/Lagos)", "Setting", "Status"]}>
            {visits.data.data.length ? visits.data.data.map((visit) => <tr key={visit.id} className={selectedId === visit.id ? "bg-violet-50" : undefined}>
              <td className={tableCell}><button type="button" className="text-left font-medium text-[#573FD1] underline" onClick={() => setSelectedId(visit.id)}>
                {visit.patient.first_name} {visit.patient.last_name}
              </button><p className="text-xs text-gray-500">{visit.patient.mrn}</p></td>
              <td className={tableCell}>{hospitalTime(visit.opened_at)}</td>
              <td className={tableCell}>{visit.care_setting}</td>
              <td className={tableCell}><Status value={visit.queue ?? visit.status} /></td>
            </tr>) : null}
          </PharmacyTable>
          <Pager meta={visits.data.meta} onPage={changePage} />
        </>}
      </PharmacyCard>}
    </div>
    {canViewVisits && <aside className="flex w-full max-w-[18rem] flex-1 flex-col gap-4">
      <CustomCalendar key={range ? "filtered" : "unfiltered"} value={range} onChange={changeRange} />
      <div className="space-y-3 rounded-xl border bg-white p-4 shadow-sm">
        {selected ? <>
          <h2 className="font-semibold">{selected.patient.first_name} {selected.patient.last_name}</h2>
          <p className="text-sm text-gray-500">{selected.patient.mrn} · Visit #{selected.id}</p>
          <Link className={secondary} to={`/pharmacy/patient-profile/${selected.patient_id}`}>Patient profile</Link>
          <Link className={secondary} to={`/pharmacy/previous-patient-records/${selected.patient_id}`}>Patient history</Link>
          {canViewMedication && <>
            <Link className={secondary} to={`/pharmacy/med-tracking?visit=${selected.id}`}>Open medication records</Link>
            <Link className={secondary} to={`/pharmacy/return-med?visit=${selected.id}`}>View or request returns</Link>
          </>}
        </> : <p className="text-sm text-gray-500">Select a patient from the log to view their details.</p>}
      </div>
    </aside>}
  </div>;
}
