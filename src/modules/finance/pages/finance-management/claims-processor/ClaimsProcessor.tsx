import { IS_DEMO } from "@/config/dataSource";
import ClaimsProcessorPreview from "./ClaimsProcessor.preview";

export default function ClaimsProcessor() {
  return IS_DEMO ? <ClaimsProcessorPreview /> : <ClaimsProcessorPreview />;
}
