import { IS_DEMO } from "@/config/dataSource";
import AttendancePage from "./AttendancePage";
import StaffAttendance from "@/pages/staff/StaffAttendance";

export default function Attendance() {
  return IS_DEMO ? <AttendancePage /> : <StaffAttendance report />;
}
