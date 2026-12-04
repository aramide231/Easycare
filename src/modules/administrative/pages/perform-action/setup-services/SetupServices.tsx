import { IS_DEMO } from "@/config/dataSource";
import SetupServicesPreview from "./SetupServices.preview";

export default function SetupServices() {
  return IS_DEMO ? <SetupServicesPreview /> : <SetupServicesPreview />;
}
