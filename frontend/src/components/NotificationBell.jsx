import { useEffect, useState } from "react";
import {
  getNotifications,
  markRead,
  markAllRead,
} from "../api/notificationApi";
export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
const notificationsPerPage = 5;

  const loadNotifications = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadNotifications();

    const timer = setInterval(
      loadNotifications,
      30000
    );

    return () => clearInterval(timer);
  }, []);

  const unread = notifications.filter(
    (n) => !n.read
  ).length;
  const indexOfLastNotification =
  currentPage * notificationsPerPage;

const indexOfFirstNotification =
  indexOfLastNotification - notificationsPerPage;

const currentNotifications =
  notifications.slice(
    indexOfFirstNotification,
    indexOfLastNotification
  );

const totalPages = Math.ceil(
  notifications.length / notificationsPerPage
);

  return (
    <div className="relative">

      <button
       onClick={() => {
  setOpen(!open);
  setCurrentPage(1);
}}
        className="relative text-2xl"
      >
        🔔

        {unread > 0 && (
          <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
       <div className="absolute right-0 mt-2 w-80 rounded-lg border bg-white shadow-lg z-50 overflow-hidden">

       <div className="flex items-center justify-between border-b p-3">

  <span className="font-semibold">
    Notifications
  </span>

  {notifications.length > 0 && (
    <button
      onClick={async () => {
        await markAllRead();
        loadNotifications();
      }}
      className="text-sm text-blue-600 hover:underline"
    >
      Clear All
    </button>
  )}

</div>
          {notifications.length === 0 ? (
            <div className="p-4 text-sm">
              No notifications
            </div>
          ) : (
            currentNotifications.map((n) => (
              <div
                key={n._id}
  onClick={async () => {
  await markRead(n._id);
  loadNotifications();
}}
               className={`cursor-pointer border-b p-3 transition hover:bg-gray-100 ${
  !n.read
    ? "bg-red-50 font-medium"
    : "bg-white"
}`}
              >
             <div className="flex items-center justify-between">

  <span className="font-semibold">
    {n.title}
  </span>

  <span className="text-lg">
    {n.type === "overdue"
      ? "🚨"
      : n.type === "assigned"
      ? "👤"
      : n.type === "resolved"
      ? "✅"
      : "📌"}
  </span>

</div>


                <div className="text-sm text-gray-600">
                  {n.message}
                </div>
                <div className="mt-1 text-xs text-gray-400">
  {new Date(n.createdAt).toLocaleString()}
</div>
              </div>
            ))
          )}
          {notifications.length > notificationsPerPage && (
  <div className="flex items-center justify-between border-t bg-gray-50 p-3">

    <button
      className="rounded px-3 py-1 text-sm hover:bg-gray-200 disabled:opacity-40"
      disabled={currentPage === 1}
      onClick={() =>
        setCurrentPage((page) => page - 1)
      }
    >
      ← Previous
    </button>

    <span className="text-sm font-medium">
      {currentPage} / {totalPages}
    </span>

    <button
      className="rounded px-3 py-1 text-sm hover:bg-gray-200 disabled:opacity-40"
      disabled={currentPage === totalPages}
      onClick={() =>
        setCurrentPage((page) => page + 1)
      }
    >
      Next →
    </button>

  </div>
)}
        </div>
      )}

    </div>
  );
}