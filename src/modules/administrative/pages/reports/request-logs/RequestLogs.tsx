import { IS_DEMO } from "@/config/dataSource";
import RequestLogsPreview from "./RequestLogs.preview";

export default function RequestLogs() {
  return IS_DEMO ? <RequestLogsPreview /> : <RequestLogsPreview />;
}
