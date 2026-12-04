import { IS_DEMO } from "@/config/dataSource";
import PurchaseLogsPreview from "./PurchaseLogs.preview";

export default function PurchaseLogs() {
  return IS_DEMO ? <PurchaseLogsPreview /> : <PurchaseLogsPreview />;
}
