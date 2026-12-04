import { IS_DEMO } from "@/config/dataSource";
import RegistrationLogsPreview from "./RegistrationLogs.preview";

export default function RegistrationLogs() {
  return IS_DEMO ? <RegistrationLogsPreview /> : <RegistrationLogsPreview />;
}
