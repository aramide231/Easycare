import { IS_DEMO } from "@/config/dataSource";
import VisitationLogsPreview from "./VisitationLogs.preview";

export default function VisitationLogs() {
  return IS_DEMO ? <VisitationLogsPreview /> : <VisitationLogsPreview />;
}
