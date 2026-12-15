import { IS_DEMO } from "@/config/dataSource";
import SetReminderPreview from "./SetReminder.preview";
import SavedReminders from "./SavedReminders";

export default function SetReminder() {
  return IS_DEMO ? <SetReminderPreview /> : <SavedReminders />;
}
