import { IS_DEMO } from "@/config/dataSource";
import RequisitionLogsPreview from "./RequisitionLogs.preview";

export default function RequisitionLogs() {
  return IS_DEMO ? <RequisitionLogsPreview /> : <RequisitionLogsPreview />;
}
