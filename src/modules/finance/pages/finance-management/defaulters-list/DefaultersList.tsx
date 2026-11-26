import { IS_DEMO } from "@/config/dataSource";
import DefaultersListPreview from "./DefaultersList.preview";

export default function DefaultersList() {
  return IS_DEMO ? <DefaultersListPreview /> : <DefaultersListPreview />;
}
