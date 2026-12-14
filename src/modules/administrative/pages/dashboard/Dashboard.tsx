import { IS_DEMO } from "@/config/dataSource";
import DashboardPreview from "./Dashboard.preview";
import SavedDashboard from "./SavedDashboard";

export default function Dashboard() {
  return IS_DEMO ? <DashboardPreview /> : <SavedDashboard />;
}
