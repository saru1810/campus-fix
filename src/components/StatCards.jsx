import { ALL_STATUSES, STATUS_STYLE } from "../lib/constants";
import { countByStatus } from "../lib/format";

export default function StatCards({ reports, active, onSelect }) {
  const c = countByStatus(reports);
  const items = [
    { key: "all", label: "Total Reports", dot: "bg-gray-400", text: "text-gray-600" },
    ...ALL_STATUSES.map((s) => ({ key: s, label: s, dot: STATUS_STYLE[s].dot, text: STATUS_STYLE[s].text })),
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
      {items.map((i) => (
        <button
          key={i.key}
          onClick={() => onSelect(i.key)}
          className={`text-left bg-white p-4 rounded-xl border shadow-xs transition hover:border-blue-400 ${
            active === i.key ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-200/80"
          }`}
        >
          <span className={`text-xs font-semibold flex items-center gap-1.5 ${i.text}`}>
            <span className={`w-2 h-2 rounded-full ${i.dot}`} /> {i.label}
          </span>
          <div className="text-2xl font-bold text-gray-900 mt-1.5">{c[i.key]}</div>
        </button>
      ))}
    </div>
  );
}