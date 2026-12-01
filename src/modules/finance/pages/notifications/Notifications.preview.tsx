import NotificationsLog from "./components/NotificationsLog";

const NotificationsPreview = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
      </div>
      <NotificationsLog />
    </div>
  );
};

export default NotificationsPreview;
