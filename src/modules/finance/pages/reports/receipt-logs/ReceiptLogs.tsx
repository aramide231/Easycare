import { IS_DEMO } from "@/config/dataSource";
import ReceiptLogsPreview from "./ReceiptLogs.preview";

export default function ReceiptLogs() {
  return IS_DEMO ? <ReceiptLogsPreview /> : <ReceiptLogsPreview />;
}
