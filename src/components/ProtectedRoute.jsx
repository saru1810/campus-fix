import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";

export default function ProtectedRoute({ children, role }) {
  const { user, profile, loading, profileIssue, createProfile, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">Loading…</div>;
  }
  if (!user) return <Navigate to="/login" replace />;

  if (!profile) {
    if (!profileIssue) {
      return <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">Loading your profile…</div>;
    }
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center space-y-3">
          <h2 className="font-bold text-gray-900">We couldn't load your profile</h2>
          <p className="text-xs text-gray-600">{profileIssue}</p>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex gap-2 justify-center pt-2">
            <button
              disabled={busy}
              onClick={async () => {
                setBusy(true); setErr("");
                try { await createProfile(); }
                catch (e) { setErr(`Could not create profile (${e.code || e.message}). Check Firestore rules and database.`); }
                setBusy(false);
              }}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold"
            >
              Create student profile
            </button>
            <button onClick={logout} className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700">
              Log out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (role && profile.role !== role) return <Navigate to="/" replace />;

  return (
    <>
      <Navbar />
      <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">{children}</main>
    </>
  );
}