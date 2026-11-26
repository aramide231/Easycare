import { IS_DEMO } from "@/config/dataSource";
import InvoiceLogsPreview from "./InvoiceLogs.preview";

export default function InvoiceLogs() {
  return IS_DEMO ? <InvoiceLogsPreview /> : <InvoiceLogsPreview />;
}
