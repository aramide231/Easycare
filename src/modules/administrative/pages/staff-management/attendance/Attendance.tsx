import { IS_DEMO } from "@/config/dataSource";
import AttendancePage from "./AttendancePage";

export default function Attendance() {
  return IS_DEMO ? <AttendancePage /> : (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold">Staff attendance</h1>
      <p className="mt-2 text-sm text-gray-600">Attendance records are unavailable.</p>
    </section>
  );
}
