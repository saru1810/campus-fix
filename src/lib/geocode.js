// Free OpenStreetMap reverse geocoding (lat/lng -> place name). Light use only.
export async function reverseGeocode(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=en&lat=${lat}&lon=${lng}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error("Place lookup failed");
  const d = await res.json();
  const a = d.address || {};
  const name = d.name || a.building || a.amenity || a.road || a.neighbourhood || a.suburb || "";
  return { name, full: d.display_name || "" };
}