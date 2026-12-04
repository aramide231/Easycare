import ActiveStaffsTable from "./components/ActiveStaffsTable";
import { buildActiveStaffs } from "./data/mockStaffs";

// ─── Build once at module level — stable across re-renders ───────────────────
const STAFFS = buildActiveStaffs();

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Active Staffs page — reached by clicking the "Staffs" card on the
 * administrative dashboard.
 */
const ActiveStaffsPage = () => {
  return <ActiveStaffsTable staffs={STAFFS} />;
};

export default ActiveStaffsPage;
