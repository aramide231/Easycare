import { IS_DEMO } from "@/config/dataSource";
import PaymentHistoryLogsPreview from "./PaymentHistoryLogs.preview";

export default function PaymentHistoryLogs() {
  return IS_DEMO ? <PaymentHistoryLogsPreview /> : <PaymentHistoryLogsPreview />;
}
