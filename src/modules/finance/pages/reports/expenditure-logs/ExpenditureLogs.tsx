import { IS_DEMO } from "@/config/dataSource";
import ExpenditureLogsPreview from "./ExpenditureLogs.preview";

export default function ExpenditureLogs() {
  return IS_DEMO ? <ExpenditureLogsPreview /> : <ExpenditureLogsPreview />;
}
