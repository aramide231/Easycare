import { IS_DEMO } from "@/config/dataSource";
import InvestigationsLogsPreview from "./InvestigationsLogs.preview";

export default function InvestigationsLogs() {
  return IS_DEMO ? <InvestigationsLogsPreview /> : <InvestigationsLogsPreview />;
}
