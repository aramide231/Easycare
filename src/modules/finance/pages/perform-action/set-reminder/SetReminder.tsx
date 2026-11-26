import { IS_DEMO } from "@/config/dataSource";
import SetReminderPreview from "./SetReminder.preview";

export default function SetReminder() {
  return IS_DEMO ? <SetReminderPreview /> : <SetReminderPreview />;
}
