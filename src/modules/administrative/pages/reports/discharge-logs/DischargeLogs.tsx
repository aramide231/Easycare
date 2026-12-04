import { IS_DEMO } from "@/config/dataSource";
import DischargeLogsPreview from "./DischargeLogs.preview";

export default function DischargeLogs() {
  return IS_DEMO ? <DischargeLogsPreview /> : <DischargeLogsPreview />;
}
