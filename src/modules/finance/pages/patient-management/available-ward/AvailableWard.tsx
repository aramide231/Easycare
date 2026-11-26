import { IS_DEMO } from "@/config/dataSource";
import AvailableWardPreview from "./AvailableWard.preview";
import Wards from "@/pages/visits/Wards";

export default function AvailableWard() {
  return IS_DEMO ? <AvailableWardPreview /> : <Wards />;
}
