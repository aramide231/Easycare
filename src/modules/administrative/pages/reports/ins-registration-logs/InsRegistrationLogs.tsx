import { IS_DEMO } from "@/config/dataSource";
import InsRegistrationLogsPreview from "./InsRegistrationLogs.preview";

export default function InsRegistrationLogs() {
  return IS_DEMO ? <InsRegistrationLogsPreview /> : <InsRegistrationLogsPreview />;
}
