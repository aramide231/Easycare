import { IS_DEMO } from "@/config/dataSource";
import ChildBirthLogsPreview from "./ChildBirthLogs.preview";

export default function ChildBirthLogs() {
  return IS_DEMO ? <ChildBirthLogsPreview /> : <ChildBirthLogsPreview />;
}
