import { IS_DEMO } from "@/config/dataSource";
import PermissionsPreview from "./Permissions.preview";

export default function Permissions() {
  return IS_DEMO ? <PermissionsPreview /> : <PermissionsPreview />;
}
