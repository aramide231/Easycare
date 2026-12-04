import { IS_DEMO } from "@/config/dataSource";
import ImmunizationLogsPreview from "./ImmunizationLogs.preview";

export default function ImmunizationLogs() {
  return IS_DEMO ? <ImmunizationLogsPreview /> : <ImmunizationLogsPreview />;
}
