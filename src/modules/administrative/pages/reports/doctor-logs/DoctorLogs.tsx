import { IS_DEMO } from "@/config/dataSource";
import DoctorLogsPreview from "./DoctorLogs.preview";

export default function DoctorLogs() {
  return IS_DEMO ? <DoctorLogsPreview /> : <DoctorLogsPreview />;
}
