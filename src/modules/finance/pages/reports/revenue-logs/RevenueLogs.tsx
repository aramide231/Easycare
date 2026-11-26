import { IS_DEMO } from "@/config/dataSource";
import RevenueLogsPreview from "./RevenueLogs.preview";

export default function RevenueLogs() {
  return IS_DEMO ? <RevenueLogsPreview /> : <RevenueLogsPreview />;
}
