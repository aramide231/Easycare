import { IS_DEMO } from "@/config/dataSource";
import DispensedMedLogsPreview from "./DispensedMedLogs.preview";

export default function DispensedMedLogs() {
  return IS_DEMO ? <DispensedMedLogsPreview /> : <DispensedMedLogsPreview />;
}
