import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const { profile, logout } = useAuth();
  const isAdmin = profile.role === "admin";
  const initials = profile.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
            <i className="fa-solid fa-wrench" />
          </div>
          <div>
            <div className="font-bold text-gray-900 leading-none tracking-tight">CampusFix</div>
            <div className="text-[11px] text-gray-500">
              {isAdmin ? "Facilities Operations Command" : "Student Facilities Portal"}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {!isAdmin && (
            <>
              <NotificationBell />
            </>
          )}
          <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">{initials}</div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-semibold text-gray-800 leading-tight">{profile.name}</div>
              <div className="text-[10px] text-gray-500 capitalize">{profile.role}</div>
            </div>
            <button onClick={logout} title="Log out" className="text-gray-400 hover:text-gray-600 p-1">
              <i className="fa-solid fa-arrow-right-from-bracket text-xs" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}