import { IS_DEMO } from "@/config/dataSource";
import AllStaffsPreview from "./AllStaffs.preview";
import SavedStaffsLog from "./components/SavedStaffsLog";

export default function AllStaffs() {
  return IS_DEMO ? <AllStaffsPreview /> : <SavedStaffsLog />;
}
