import NotificationsTable from "./components/NotificationsTable";
import { buildNotifications } from "./data/mockNotifications";

// ─── Build once at module level — stable across re-renders ───────────────────
const NOTIFICATIONS = buildNotifications();

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Notifications page — reached by clicking the "Notifications" card on the
 * administrative dashboard.
 */
const NotificationsPage = () => {
  return <NotificationsTable notifications={NOTIFICATIONS} />;
};

export default NotificationsPage;
