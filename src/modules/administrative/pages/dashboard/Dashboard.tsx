import { IS_DEMO } from "@/config/dataSource";
import DashboardPreview from "./Dashboard.preview";
import AdminDashboardPage from "./AdminDashboardPage";

export default function Dashboard() {
  return IS_DEMO ? <DashboardPreview /> : <AdminDashboardPage />;
}
