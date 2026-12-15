import { IS_DEMO } from "@/config/dataSource";
import PreviewComponent from "./DiagnosticsDashboard.preview";
import SavedDiagnosticsDashboard from "../saved/SavedDiagnosticsDashboard";

export default function MergedComponent() {
  return IS_DEMO ? <PreviewComponent /> : <SavedDiagnosticsDashboard module="diagnostics" />;
}
