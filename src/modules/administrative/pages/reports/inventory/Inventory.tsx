import { IS_DEMO } from "@/config/dataSource";
import InventoryPreview from "./Inventory.preview";

export default function Inventory() {
  return IS_DEMO ? <InventoryPreview /> : <InventoryPreview />;
}
