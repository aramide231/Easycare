import { IS_DEMO } from "@/config/dataSource";
import ServiceListPreview from "./ServiceList.preview";

export default function ServiceList() {
  return IS_DEMO ? <ServiceListPreview /> : <ServiceListPreview />;
}
