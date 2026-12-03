import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { subscribeAllReports } from "../services/reports";
import { BUILDINGS, CATEGORIES, STATUSES, STATUS_STYLE } from "../lib/constants";
import { countByStatus, locationText, shortId } from "../lib/format";
import StatCards from "../components/StatCards";
import StatusBadge from "../components/StatusBadge";

ChartJS.register(ArcElement, Tooltip, Legend);

const select =
  "text-xs px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 outline-none focus:ring-1 focus:ring-blue-500";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [building, setBuilding] = useState("all");

  useEffect(() => subscribeAllReports(setReports), []);

  const counts = countByStatus(reports);
  const shown = reports.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      (category === "all" || r.category === category) &&
      (building === "all" || r.location?.building === building)
  );

  const chartData = {
    labels: STATUSES,
    datasets: [{ data: STATUSES.map((s) => counts[s]), backgroundColor: STATUSES.map((s) => STATUS_STYLE[s].chart), borderWidth: 0 }],
  };

  return (
    <>
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-7 mb-6 border border-slate-800 shadow-sm">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-semibold text-xs border border-blue-400/20">
          <i className="fa-solid fa-shield-halved text-emerald-400" /> Facilities Operations Command
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">Campus Facilities Command Portal</h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">Review incoming issues, advance progress, and update students.</p>
      </div>

      <StatCards reports={reports} active={status} onSelect={setStatus} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900 text-sm"><i className="fa-solid fa-list-check text-blue-600 mr-2" />All Campus Reports</h2>
            <div className="flex flex-wrap gap-2">
              <select className={select} value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">All Statuses</option>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <select className={select} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
              </select>
              <select className={select} value={building} onChange={(e) => setBuilding(e.target.value)}>
                <option value="all">All Buildings</option>
                {BUILDINGS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-600">
              <thead className="bg-gray-50/80 text-[11px] text-gray-500 uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="py-2.5 px-3">Ticket / Title</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shown.length === 0 && (
                  <tr><td colSpan={5} className="py-6 text-center text-gray-400">No reports match the filters.</td></tr>
                )}
                {shown.map((r) => (
                  <tr key={r.id} onClick={() => navigate(`/report/${r.id}`)} className={`cursor-pointer hover:bg-blue-50/40 transition ${r.status === "New" ? "bg-slate-50/50" : ""}`}>
                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-gray-900 block">#{shortId(r.id)}</span>
                      <span className="font-medium text-gray-800">{r.title}</span>
                    </td>
                    <td className="py-3 px-3"><span className="px-2 py-0.5 bg-gray-100 rounded text-[11px] font-medium text-gray-700">{r.category}</span></td>
                    <td className="py-3 px-3 font-semibold text-gray-700">{locationText(r.location)}</td>
                    <td className="py-3 px-3"><StatusBadge status={r.status} /></td>
                    <td className="py-3 px-3 text-right">
                      <span className="px-2.5 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold">Manage</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs h-fit">
          <h3 className="font-bold text-gray-900 text-sm mb-4 pb-3 border-b border-gray-100">
            <i className="fa-solid fa-chart-pie text-blue-600 mr-2" />Status Breakdown
          </h3>
          <div className="relative w-44 mx-auto my-3">
            <Doughnut data={chartData} options={{ cutout: "70%", plugins: { legend: { display: false } } }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-gray-900">{counts.all}</span>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-gray-100 text-xs">
            {STATUSES.map((s) => (
              <div key={s} className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-100">
                <span className="flex items-center gap-1.5"><span className={`w-2.5 h-2.5 rounded-full ${STATUS_STYLE[s].dot}`} />{s}</span>
                <span className="font-bold text-gray-800">{counts[s]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}