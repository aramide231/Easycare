import { IS_DEMO } from "@/config/dataSource";
import ReportWritingLogsPreview from "./ReportWritingLogs.preview";

export default function ReportWritingLogs() {
  return IS_DEMO ? <ReportWritingLogsPreview /> : <ReportWritingLogsPreview />;
}
