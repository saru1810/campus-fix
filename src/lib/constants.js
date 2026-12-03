export const STATUSES = ["New", "Viewed", "Pending", "Resolved"]; // normal pipeline
export const ALL_STATUSES = [...STATUSES, "Rejected"];

// Full class strings so Tailwind can see them
export const STATUS_STYLE = {
  New: {
    badge: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-500", text: "text-slate-700",
    box: "border-slate-200 bg-slate-50", icon: "fa-regular fa-paper-plane text-slate-600",
    msg: "Your report has been submitted.", chart: "#64748b",
  },
  Viewed: {
    badge: "bg-purple-50 text-purple-700 border-purple-200", dot: "bg-purple-500", text: "text-purple-700",
    box: "border-purple-200 bg-purple-50/60", icon: "fa-regular fa-eye text-purple-600",
    msg: "The admin has seen your report.", chart: "#a855f7",
  },
  Pending: {
    badge: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500", text: "text-amber-800",
    box: "border-amber-200 bg-amber-50/60", icon: "fa-solid fa-person-digging text-amber-600",
    msg: "Your issue is being worked on.", chart: "#f59e0b",
  },
  Resolved: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500", text: "text-emerald-700",
    box: "border-emerald-200 bg-emerald-50/60", icon: "fa-regular fa-circle-check text-emerald-600",
    msg: "Your issue has been fixed.", chart: "#10b981",
  },
    Rejected: {
    badge: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500", text: "text-red-700",
    box: "border-red-200 bg-red-50/60", icon: "fa-regular fa-circle-xmark text-red-600",
    msg: "Your report was rejected. See the admin's reason below.", chart: "#ef4444",
  },
};

export const CATEGORIES = [
  { name: "Electricity", icon: "fa-bolt" },
  { name: "Wi-Fi & Net", icon: "fa-wifi" },
  { name: "Plumbing", icon: "fa-faucet-drip" },
  { name: "Furniture", icon: "fa-chair" },
  { name: "Sanitation", icon: "fa-broom" },
  { name: "Other", icon: "fa-ellipsis" },
];

export const FLOORS = ["Ground Floor", "1st Floor", "2nd Floor", "3rd Floor"];

// TODO: set to YOUR college. In Google Maps, right-click the college and click the
// coordinates at the top of the menu to copy them as "lat, lng".
export const CAMPUS_CENTER = [12.9716, 77.5946];

// Your campus places. rooms:false hides Floor/Room for places like libraries.
//
// To make the map auto-detect a building: drop a pin on it in the report form. The
// coordinates appear under the map. Add them to that building's entry, like:
//   "Main Library": { type: "Library", rooms: false, lat: 12.97120, lng: 77.59410 },
// (optional: radius: 50, in metres. Default is 60.)
export const BUILDING_INFO = {
  "Science Complex": { type: "Academic block", rooms: true },
  "Engineering Hall": { type: "Academic block", rooms: true },
  "Block B": { type: "Classroom block", rooms: true },
  "Main Library": { type: "Library", rooms: false },
  "Student Center": { type: "Canteen & activities", rooms: false },
  "Campus Grounds": { type: "Outdoor area", rooms: false },
};

export const BUILDINGS = Object.keys(BUILDING_INFO);

const findKey = (name = "") => BUILDINGS.find((b) => b.toLowerCase() === name.trim().toLowerCase());

// "block b " -> "Block B"; unknown names are kept as typed
export const canonicalBuilding = (name = "") => findKey(name) || name.trim();
export const buildingType = (name) => BUILDING_INFO[findKey(name)]?.type || "";
// Rooms/floors apply unless the place is known to have none (library, grounds…)
export const roomsApply = (name) => {
  const k = findKey(name);
  return k ? BUILDING_INFO[k].rooms : true;
};

function distanceM(lat1, lng1, lat2, lng2) {
  const R = 6371000, rad = (d) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// Building whose configured coordinates are closest to the pin ("" if none in range)
export function nearestBuilding(lat, lng) {
  let best = "", bestD = Infinity;
  for (const [name, info] of Object.entries(BUILDING_INFO)) {
    if (info.lat == null) continue;
    const d = distanceM(lat, lng, info.lat, info.lng);
    if (d <= (info.radius ?? 60) && d < bestD) { best = name; bestD = d; }
  }
  return best;
}

// Fallback: if the map's place name mentions one of our buildings, use it
export const matchBuilding = (text) =>
  BUILDINGS.find((b) => text.toLowerCase().includes(b.toLowerCase())) || "";