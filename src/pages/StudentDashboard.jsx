import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { subscribeMyReports } from "../services/reports";
import StatCards from "../components/StatCards";
import ReportCard from "../components/ReportCard";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => subscribeMyReports(user.uid, setReports), [user.uid]);

  const shown = filter === "all" ? reports : reports.filter((r) => r.status === filter);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-blue-600 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Live status tracking
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            {greeting()}, {profile.name.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-gray-500">Track your campus repair requests in real time.</p>
        </div>
        <Link
          to="/report/new"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-sm transition self-start sm:self-auto"
        >
          <i className="fa-solid fa-plus" /> Report an Issue
        </Link>
      </div>

      <StatCards reports={reports} active={filter} onSelect={setFilter} />

      <h2 className="font-semibold text-gray-700 text-sm mb-3">My Recent Reports</h2>
      <div className="space-y-3">
        {shown.length === 0 && (
          <div className="bg-white p-8 text-center text-xs text-gray-500 rounded-xl border border-gray-200">
            No reports here yet.
          </div>
        )}
        {shown.map((r) => <ReportCard key={r.id} report={r} />)}
      </div>
    </>
  );
}