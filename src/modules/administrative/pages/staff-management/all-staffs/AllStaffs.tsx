import { IS_DEMO } from "@/config/dataSource";
import AllStaffsPreview from "./AllStaffs.preview";

export default function AllStaffs() {
  return IS_DEMO ? <AllStaffsPreview /> : <AllStaffsPreview />;
}
