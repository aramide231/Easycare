import ActiveStaffsTable from "./components/ActiveStaffsTable";
import { buildActiveStaffs } from "./data/mockStaffs";
import { IS_DEMO } from "@/config/dataSource";
import { listStaff, listStaffDirectory, type DirectoryStaff, type ManagedStaff } from "@/api/staff";
import { LoadState, useLoad } from "@/components/visits/visitWorkspace";
import { useAuth } from "@/context/AuthContext";
import { HOSPITAL_TIMEZONE } from "@/api/visits";

// ─── Build once at module level — stable across re-renders ───────────────────
const STAFFS = IS_DEMO ? buildActiveStaffs() : [];

function SavedActiveStaff() {
  const { user } = useAuth();
  const canManage = user?.permissions?.includes("staff.manage") ?? false;
  const staff = useLoad("active-staff:" + canManage, async (signal) => {
    const loadPage = canManage ? listStaff : listStaffDirectory;
    const active: (DirectoryStaff | ManagedStaff)[] = [];
    let page = 1;
    let lastPage = 1;
    while (page <= lastPage) {
      const result = await loadPage("", page, signal, 100);
      lastPage = result.meta.last_page;
      active.push(...result.data.filter((record) => record.is_active));
      page += 1;
    }
    return [...new Map(active.map((record) => [record.id, record])).values()];
  });

  return <>
    <LoadState {...staff} />
    {staff.data && <ActiveStaffsTable saved staffs={staff.data.map((record) => {
      const login = "last_login_at" in record && record.last_login_at ? new Date(record.last_login_at) : null;
      return {
        id: record.id, name: record.name, phone: record.username,
        loginDate: login?.toLocaleDateString("en-NG", { timeZone: HOSPITAL_TIMEZONE }) ?? "—",
        loginTime: login?.toLocaleTimeString("en-NG", { timeZone: HOSPITAL_TIMEZONE, hour: "numeric", minute: "2-digit" }) ?? "",
        gender: "—", department: record.department?.name ?? "—",
        role: ("roles" in record ? record.roles.map((role) => role.name).join(", ") : "") || "—",
      };
    })} />}
  </>;
}
// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Active Staffs page — reached by clicking the "Staffs" card on the
 * administrative dashboard.
 */
const ActiveStaffsPage = () => {
  return IS_DEMO ? <ActiveStaffsTable staffs={STAFFS} /> : <SavedActiveStaff />;
};

export default ActiveStaffsPage;
