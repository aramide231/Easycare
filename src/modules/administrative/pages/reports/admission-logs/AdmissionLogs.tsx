import { IS_DEMO } from "@/config/dataSource";
import AdmissionLogsPreview from "./AdmissionLogs.preview";

export default function AdmissionLogs() {
  return IS_DEMO ? <AdmissionLogsPreview /> : <AdmissionLogsPreview />;
}
