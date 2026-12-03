import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { subscribeNotifications, markNotificationRead } from "../services/reports";
import { formatTime } from "../lib/format";

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => subscribeNotifications(user.uid, setItems), [user.uid]);

  const unread = items.filter((n) => !n.read).length;

  async function openItem(n) {
    setOpen(false);
    if (!n.read) await markNotificationRead(n.id);
    navigate(`/report/${n.reportId}`);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-9 h-9 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center relative transition"
      >
        <i className="fa-regular fa-bell text-sm" />
        {unread > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 text-xs">
          <div className="px-4 py-2 border-b border-gray-100 font-bold text-gray-900">Notifications</div>
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
            {items.length === 0 && <p className="px-4 py-6 text-center text-gray-400">No notifications yet.</p>}
            {items.map((n) => (
              <button key={n.id} onClick={() => openItem(n)} className="w-full text-left px-4 py-3 hover:bg-gray-50 transition">
                <p className={n.read ? "text-gray-500" : "text-gray-900 font-semibold"}>{n.message}</p>
                <span className="text-[10px] text-gray-400">{formatTime(n.createdAt)}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}