import { IS_DEMO } from "@/config/dataSource";
import AttendancePage from "./AttendancePage";

export default function Attendance() {
  return IS_DEMO ? <AttendancePage /> : <AttendancePage />;
}
