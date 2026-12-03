import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { deleteReport, markViewed, rejectReport, subscribeReport, updateStatus } from "../services/reports";
import { STATUSES, STATUS_STYLE } from "../lib/constants";
import { formatTime, locationText, shortId } from "../lib/format";
import StatusBadge from "../components/StatusBadge";

export default function ReportDetails() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const isAdmin = profile.role === "admin";

  const [report, setReport] = useState(undefined); // undefined = loading, null = not found / no access
  const [status, setStatus] = useState("");
  const [remark, setRemark] = useState("");
  const [notice, setNotice] = useState(null); // { ok, text }
  const [saving, setSaving] = useState(false);
  const viewedRef = useRef(null);

  const flash = (ok, text) => {
    setNotice({ ok, text });
    setTimeout(() => setNotice(null), 6000);
  };

  useEffect(() => subscribeReport(id, setReport), [id]);

  // Admin opens a "New" report -> auto-advance to "Viewed" (once)
  useEffect(() => {
    if (isAdmin && report?.status === "New" && viewedRef.current !== report.id) {
      viewedRef.current = report.id;
      markViewed(report);
    }
  }, [isAdmin, report]);

  useEffect(() => {
    if (report) { setStatus(report.status); setRemark(report.adminRemark || ""); }
  }, [report?.status, report?.adminRemark]); // eslint-disable-line

  if (report === undefined) return <p className="text-sm text-gray-500">Loading…</p>;
  if (report === null) return <p className="text-sm text-gray-500">Report not found.</p>;

  const rejected = report.status === "Rejected";
  const resolved = report.status === "Resolved";
  const idx = rejected ? -1 : STATUSES.indexOf(report.status);
  const style = STATUS_STYLE[report.status];
  const canDelete = !isAdmin && report.createdBy === user.uid && report.status === "New";
  const loc = report.location;

  // Forward-only pipeline, plus Rejected (until the report is resolved)
  const options = resolved ? ["Resolved"] : [...STATUSES.slice(idx), "Rejected"];
  const choosingReject = status === "Rejected";

  async function handleUpdate() {
    const text = remark.trim();
    try {
      if (choosingReject) {
        if (!text) {
          flash(false, "Please enter a reason for rejection. The student will see it.");
          return;
        }
        if (!confirm("Reject this report? The student will be notified and the report will be closed.")) return;
        setSaving(true);
        await rejectReport(report, text);
        flash(true, "Report rejected. The student has been notified.");
      } else {
        setSaving(true);
        await updateStatus(report, status, text);
        flash(true, "Status updated. The student has been notified.");
      }
    } catch (err) {
      console.error(err);
      flash(false, `Could not update: ${err.code || err.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete report #${shortId(report.id)}?`)) return;
    await deleteReport(report.id);
    navigate("/");
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between">
        <button onClick={() => navigate("/")} className="text-xs font-semibold text-blue-600 hover:text-blue-800">
          <i className="fa-solid fa-arrow-left text-[11px] mr-1.5" /> Back to {isAdmin ? "Admin Command" : "Dashboard"}
        </button>
        <span className="text-xs font-mono font-bold text-gray-600">Ticket #{shortId(report.id)}</span>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 mb-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <StatusBadge status={report.status} />
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{report.category}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">{report.title}</h1>
          <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-4">
            <span><i className="fa-regular fa-user mr-1 text-gray-400" />Reported by {report.reporterName}</span>
            <span><i className="fa-regular fa-clock mr-1 text-gray-400" />{formatTime(report.createdAt)}</span>
            <span><i className="fa-solid fa-location-dot mr-1 text-gray-400" />{locationText(loc)}</span>
          </div>
        </div>
        {canDelete && (
          <button onClick={handleDelete} className="self-start px-3.5 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 border border-red-200">
            <i className="fa-solid fa-trash-can text-[11px] mr-1.5" /> Delete Report
          </button>
        )}
      </div>

      {/* Progress tracker */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 mb-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 text-sm"><i className="fa-solid fa-bars-progress text-blue-600 mr-2" />Progress Tracker</h3>
          <span className={`text-xs font-semibold ${rejected ? "text-red-600" : "text-gray-500"}`}>
            {rejected ? "Closed: Rejected" : `Stage ${idx + 1} of 4: ${report.status}`}
          </span>
        </div>
        <div className="relative py-2">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2" />
          <div className="absolute top-1/2 left-0 h-1 bg-blue-600 -translate-y-1/2 transition-all duration-300" style={{ width: `${((idx + 1) / 4) * 100}%` }} />
          <div className="relative grid grid-cols-4 gap-2 text-center">
            {STATUSES.map((s, i) => (
              <div key={s} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ring-4 transition ${
                  i <= idx ? "bg-blue-600 text-white ring-blue-100" : "bg-gray-200 text-gray-500 ring-white"}`}>
                  {i < idx ? <i className="fa-solid fa-check" /> : i + 1}
                </div>
                <span className={`text-xs mt-2 ${i <= idx ? "font-bold text-gray-900" : "font-semibold text-gray-500"}`}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={`mt-6 p-3.5 rounded-xl border flex items-center gap-3 text-xs ${style.box}`}>
          <i className={`${style.icon} text-base`} />
          <div>
            <div className="font-bold text-gray-900">Status: {report.status}</div>
            <div className="text-gray-600">{style.msg}</div>
          </div>
        </div>
        {report.adminRemark && (
          <div className={`mt-3 p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
            rejected ? "bg-red-50/70 border-red-200 text-red-900" : "bg-blue-50/70 border-blue-200 text-blue-900"}`}>
            <i className={`fa-solid fa-message mt-0.5 ${rejected ? "text-red-600" : "text-blue-600"}`} />
            <div>
              <span className="font-bold block text-[11px] uppercase tracking-wider">
                {rejected ? "Reason for rejection:" : "Admin Remark:"}
              </span>
              {report.adminRemark}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Evidence */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-xs">
          <h3 className="font-bold text-gray-900 text-sm mb-4"><i className="fa-solid fa-camera text-blue-600 mr-2" />Evidence &amp; Issue Particulars</h3>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {report.imageUrl && (
              <div className="sm:col-span-5">
                <img src={report.imageUrl} alt="Incident" className="w-full h-44 object-cover rounded-lg border border-gray-200" />
              </div>
            )}
            <div className={report.imageUrl ? "sm:col-span-7" : "sm:col-span-12"}>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Student Description</span>
              <p className="text-xs text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-200 leading-relaxed">
                {report.description || "No description provided."}
              </p>
              <div className="mt-4 p-3 rounded-lg bg-gray-50 border border-gray-200 flex items-center gap-3 text-xs">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0"><i className="fa-solid fa-location-dot" /></div>
                <div className="min-w-0">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold block">Campus Location</span>
                  <span className="font-bold text-gray-900">{locationText(loc)}</span>
                  {loc?.lat != null && (
                    <a
                      href={`https://www.openstreetmap.org/?mlat=${loc.lat}&mlon=${loc.lng}#map=19/${loc.lat}/${loc.lng}`}
                      target="_blank" rel="noreferrer"
                      className="block text-[11px] text-blue-600 font-semibold hover:underline mt-0.5"
                    >
                      View on map <i className="fa-solid fa-arrow-up-right-from-square text-[9px]" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-5 space-y-4">
          {notice && (
            <div className={`p-3 rounded-lg border text-xs font-medium ${
              notice.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"}`}>
              <i className={`fa-solid ${notice.ok ? "fa-circle-check" : "fa-circle-exclamation"} mr-1.5`} />
              {notice.text}
            </div>
          )}

          {isAdmin ? (
            rejected ? (
              <div className="bg-white rounded-xl border border-red-200 p-5 sm:p-6 shadow-xs text-xs text-gray-600 space-y-2">
                <h3 className="font-bold text-red-700 text-sm"><i className="fa-regular fa-circle-xmark mr-2" />Report rejected</h3>
                <p>This report is closed. The student has been notified and can see your reason.</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="font-bold text-gray-900 text-sm"><i className="fa-solid fa-shield-halved text-blue-600 mr-2" />Admin Management Panel</h3>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Status</label>
                  <select
                    value={status} onChange={(e) => setStatus(e.target.value)}
                    className={`w-full text-xs px-3 py-2.5 rounded-lg border bg-white font-semibold focus:ring-2 outline-none ${
                      choosingReject ? "border-red-300 text-red-700 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500"}`}
                  >
                    {options.map((s) => (
                      <option key={s} value={s}>
                        {s === "Rejected" ? "Rejected (closes the report)" : `${s}${s === report.status ? " (Current)" : ""}`}
                      </option>
                    ))}
                  </select>
                  <p className={`text-[10px] mt-1 ${choosingReject ? "text-red-600" : "text-gray-400"}`}>
                    {choosingReject
                      ? "Rejecting closes the report. The student is notified with your reason."
                      : "Rule: status cannot be reverted to an earlier stage."}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    {choosingReject ? "Reason for rejection (required)" : "Remark for the student (optional)"}
                  </label>
                  <textarea
                    rows={3} value={remark} onChange={(e) => setRemark(e.target.value)}
                    placeholder={choosingReject ? "e.g. Duplicate of an existing report." : "e.g. Technician dispatched to inspect the fixture."}
                    className={`w-full text-xs p-3 rounded-lg border focus:ring-2 outline-none ${
                      choosingReject ? "border-red-300 focus:ring-red-400" : "border-gray-300 focus:ring-blue-500"}`}
                  />
                </div>
                <button
                  onClick={handleUpdate} disabled={saving}
                  className={`w-full py-2.5 rounded-xl text-white text-xs font-semibold shadow-xs disabled:opacity-60 ${
                    choosingReject ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"}`}
                >
                  <i className={`fa-solid ${choosingReject ? "fa-ban" : "fa-check"} text-[11px] mr-1.5`} />
                  {saving ? "Saving…" : choosingReject ? "Reject Report" : "Update Status"}
                </button>
              </div>
            )
          ) : (
            <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs space-y-3">
              <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider">What each stage means</h4>
              {[
                ["New", "Your report is received and queued."],
                ["Viewed", "Admin has reviewed your details and photo."],
                ["Pending", "Fix is scheduled or in progress."],
                ["Resolved", "Work has been verified and closed."],
                ["Rejected", "The admin could not take this on. See the reason shown above."],
              ].map(([s, d]) => (
                <div key={s} className="flex items-start gap-2 text-xs text-gray-600">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${STATUS_STYLE[s].dot}`} />
                  <div><strong className={STATUS_STYLE[s].text}>{s}:</strong> {d}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}