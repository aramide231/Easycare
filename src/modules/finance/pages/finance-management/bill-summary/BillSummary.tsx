import { IS_DEMO } from "@/config/dataSource";
import BillSummaryPreview from "./BillSummary.preview";

export default function BillSummary() {
  return IS_DEMO ? <BillSummaryPreview /> : <BillSummaryPreview />;
}
