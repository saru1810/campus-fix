import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import { formatTime, locationText, shortId } from "../lib/format";

export default function ReportCard({ report }) {
  return (
    <Link
      to={`/report/${report.id}`}
      className="block bg-white p-4 sm:p-5 rounded-xl border border-gray-200/80 shadow-xs hover:border-blue-400 hover:shadow-sm transition"
    >
      <div className="flex flex-col sm:flex-row gap-4">
        {report.imageUrl ? (
          <img src={report.imageUrl} alt="" className="w-full sm:w-32 h-24 object-cover rounded-lg border border-gray-200 shrink-0" />
        ) : (
          <div className="w-full sm:w-32 h-24 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
            <i className="fa-regular fa-image text-xl" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-gray-700">#{shortId(report.id)}</span>
              <StatusBadge status={report.status} />
              <span className="text-xs text-gray-400">• {formatTime(report.createdAt)}</span>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">{report.category}</span>
          </div>
          <h3 className="text-base font-semibold text-gray-900">{report.title}</h3>
          <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{report.description}</p>
          <div className="flex items-center justify-between pt-2 mt-2 border-t border-gray-100 text-xs text-gray-500">
            <span className="flex items-center gap-2">
              <i className="fa-solid fa-location-dot text-blue-600" />
              <span className="font-medium text-gray-700">{locationText(report.location)}</span>
              {report.adminRemark && <span className="hidden sm:inline text-amber-700 font-medium">• Remark attached</span>}
            </span>
            <span className="text-blue-600 font-semibold">View Details →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}