import { IS_DEMO } from "@/config/dataSource";
import MainStoreLogsPreview from "./MainStoreLogs.preview";

export default function MainStoreLogs() {
  return IS_DEMO ? <MainStoreLogsPreview /> : <MainStoreLogsPreview />;
}
