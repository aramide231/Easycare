import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { attendanceRecords, saveAttendance, type AttendanceRecord } from "@/api/staffWorkflows";
import { hospitalTime } from "@/api/visits";
import { CommandState, CommandSubmit, LoadState, Pager, useCommand, useLoad } from "@/components/visits/visitWorkspace";
import { Badge, adminControl as control, adminSecondary as secondary } from "@/components/admin/adminUi";
import { useAuth } from "@/context/AuthContext";
import { getRoleHomePath } from "@/lib/authRoutes";
import { panel, RecordTable } from "@/pages/financial/FinancialRecords";

const emptyFilters = { from: "", to: "", q: "" };

export default function StaffAttendance({ report = false }: { report?: boolean }) {
  const { user } = useAuth();
  const [draft, setDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const canRead = !!user && (!report || !!user.permissions?.includes("staff.manage"));
  const rows = useLoad("attendance:" + JSON.stringify([report, page, filters]), (signal) =>
    attendanceRecords(report, page, filters, signal), canRead);
  const command = useCommand(({ current }: { current: number | null }, key) => saveAttendance(user!.id!, current, key), (record) => {
    setNotice(record.clock_out_at ? "Clock-out saved." : "Clock-in saved.");
    setPage(1);
    rows.reload();
  });
  const current = rows.data?.current;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setFilters({ ...draft, q: draft.q.trim() });
  }

  if (!canRead) return <p role="alert">Your account needs staff administration access.</p>;
  return <section className={panel + (report ? "" : " mx-auto my-6 max-w-5xl")}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl font-semibold">{report ? "Attendance" : "My Attendance"}</h1>
      <Link className={secondary} to={report ? "/staff-attendance" : getRoleHomePath(user.userRole)}>
        {report ? "My attendance" : "Dashboard"}
      </Link>
    </div>
    {!report && typeof user.id === "number" && <form className="space-y-2 rounded-lg border p-4" onSubmit={(event) => {
      event.preventDefault();
      void command.submit(() => ({ current: current?.id ?? null }));
    }}>
      {rows.data && <p className="text-sm text-gray-700">{current ? "Clocked in at " + hospitalTime(current.clock_in_at) : "You are clocked out."}</p>}
      {notice && <p role="status" className="text-sm text-green-700">{notice}</p>}
      <CommandState command={command} reload={() => window.location.reload()} />
      <CommandSubmit command={command} disabled={!rows.data && !command.uncertain} label={current ? "Clock out" : "Clock in"} />
    </form>}
    <form className="flex flex-wrap items-end gap-3" onSubmit={applyFilters}>
      {report && <label className="text-sm">Staff name or code
        <input type="search" className={control} maxLength={100} value={draft.q} onChange={(event) => setDraft({ ...draft, q: event.target.value })} />
      </label>}
      <label className="text-sm">From
        <input type="date" className={control} value={draft.from} max={draft.to || undefined} onChange={(event) => setDraft({ ...draft, from: event.target.value })} />
      </label>
      <label className="text-sm">To
        <input type="date" className={control} value={draft.to} min={draft.from || undefined} onChange={(event) => setDraft({ ...draft, to: event.target.value })} />
      </label>
      <button className={secondary}>Apply filters</button>
      {Object.values(filters).some(Boolean) && <button type="button" className={secondary} onClick={() => { setDraft(emptyFilters); setFilters(emptyFilters); setPage(1); }}>Clear</button>}
    </form>
    <p className="text-sm text-gray-600">Dates filter by clock-in time in Africa/Lagos.</p>
    <LoadState {...rows} />
    {rows.data && <>
      <RecordTable rows={rows.data.data} columns={[
        ...(report ? [{ label: "Staff", cell: (row: AttendanceRecord) => row.staff_name + (row.staff_code ? " · " + row.staff_code : "") }] : []),
        { label: "Clock in", cell: (row) => hospitalTime(row.clock_in_at) },
        { label: "Clock out", cell: (row) => row.clock_out_at ? hospitalTime(row.clock_out_at) : <Badge tone="green">On shift</Badge> },
      ]} />
      <Pager meta={rows.data} onPage={setPage} />
    </>}
  </section>;
}
