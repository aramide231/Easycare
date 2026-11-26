import { IS_DEMO } from "@/config/dataSource";
import PreAuthorizationLogsPreview from "./PreAuthorizationLogs.preview";

export default function PreAuthorizationLogs() {
  return IS_DEMO ? <PreAuthorizationLogsPreview /> : <PreAuthorizationLogsPreview />;
}
