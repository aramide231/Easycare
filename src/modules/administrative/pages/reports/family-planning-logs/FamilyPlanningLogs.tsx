import { IS_DEMO } from "@/config/dataSource";
import FamilyPlanningLogsPreview from "./FamilyPlanningLogs.preview";

export default function FamilyPlanningLogs() {
  return IS_DEMO ? <FamilyPlanningLogsPreview /> : <FamilyPlanningLogsPreview />;
}
