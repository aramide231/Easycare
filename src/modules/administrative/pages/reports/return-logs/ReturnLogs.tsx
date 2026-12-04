import { IS_DEMO } from "@/config/dataSource";
import ReturnLogsPreview from "./ReturnLogs.preview";

export default function ReturnLogs() {
  return IS_DEMO ? <ReturnLogsPreview /> : <ReturnLogsPreview />;
}
