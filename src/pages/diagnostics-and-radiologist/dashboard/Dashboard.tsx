import { IS_DEMO } from "@/config/dataSource";
import PreviewComponent from "./Dashboard.preview";
import SavedDiagnosticsDashboard from "@/pages/diagnostics/saved/SavedDiagnosticsDashboard";

export default function MergedComponent() {
  return IS_DEMO ? <PreviewComponent /> : <SavedDiagnosticsDashboard module="diagnostics-and-radiologist" />;
}
