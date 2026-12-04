import { IS_DEMO } from "@/config/dataSource";
import AnteNatalLogsPreview from "./AnteNatalLogs.preview";

export default function AnteNatalLogs() {
  return IS_DEMO ? <AnteNatalLogsPreview /> : <AnteNatalLogsPreview />;
}
