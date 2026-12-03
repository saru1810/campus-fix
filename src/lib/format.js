import { ALL_STATUSES } from "./constants";

export const toDate = (ts) => ts?.toDate?.() ?? new Date();

export const formatTime = (ts) =>
  toDate(ts).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const shortId = (id) => "CF-" + id.slice(0, 5).toUpperCase();

export const locationText = (l) => {
  if (!l) return "Location not specified";
  const parts = [...new Set([l.building, l.floor, l.room, l.place].filter(Boolean))];
  return parts.join(" · ") || (l.lat != null ? "Pinned on map" : "Location not specified");
};

export function countByStatus(reports) {
  const c = { all: reports.length };
  ALL_STATUSES.forEach((s) => (c[s] = 0));
  reports.forEach((r) => { if (c[r.status] !== undefined) c[r.status]++; });
  return c;
}