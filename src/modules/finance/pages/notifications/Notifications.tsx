import { IS_DEMO } from "@/config/dataSource";
import NotificationsPreview from "./Notifications.preview";

export default function Notifications() {
  return IS_DEMO ? <NotificationsPreview /> : <NotificationsPreview />;
}
