import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createReport } from "../services/reports";
import { uploadImage } from "../lib/cloudinary";
import { reverseGeocode } from "../lib/geocode";
import {
  BUILDINGS, CATEGORIES, FLOORS,
  buildingType, canonicalBuilding, matchBuilding, nearestBuilding, roomsApply,
} from "../lib/constants";
import LocationPicker from "../components/LocationPicker";

const field =
  "w-full text-sm px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none";
const card = "bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-xs";

export default function ReportForm() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [room, setRoom] = useState("");
  const [place, setPlace] = useState("");
  const [pin, setPin] = useState(null); // { lat, lng }
  const [placeLoading, setPlaceLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const reqRef = useRef(0);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  const roomsOk = roomsApply(building); // false for library, grounds, etc.

  // Pin dropped/dragged -> write the location fields automatically
  async function handlePick(p) {
    setPin(p);
    const near = nearestBuilding(p.lat, p.lng);
    setBuilding(near);
    setPlace("");

    const id = ++reqRef.current; // ignore stale lookups
    setPlaceLoading(true);
    try {
      const g = await reverseGeocode(p.lat, p.lng);
      if (id !== reqRef.current) return;
      setPlace(g.name);
      if (!near) {
        const m = matchBuilding(`${g.name} ${g.full}`);
        if (m) setBuilding(m);
      }
    } catch {
      /* lookup failed: the user can still type the location */
    } finally {
      if (id === reqRef.current) setPlaceLoading(false);
    }
  }

  function clearPin() {
    reqRef.current++;
    setPin(null);
    setPlaceLoading(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const imageUrl = file ? await uploadImage(file) : "";
      const id = await createReport({
        title: title.trim(),
        description: description.trim(),
        category,
        imageUrl,
        location: {
          building: canonicalBuilding(building),
          floor: roomsOk ? floor : "",
          room: roomsOk ? room.trim() : "",
          place: place.trim(),
          lat: pin?.lat ?? null,
          lng: pin?.lng ?? null,
        },
        createdBy: user.uid,
        reporterName: profile.name,
      });
      navigate(`/report/${id}`);
    } catch (err) {
      console.error(err);
      setError(`${err.code ? err.code + ": " : ""}${err.message || "Could not submit the report."}`);
      setBusy(false);
    }
  }

  return (
    <>
      <button onClick={() => navigate("/")} className="mb-5 text-xs font-semibold text-blue-600 hover:text-blue-800">
        <i className="fa-solid fa-arrow-left text-[11px] mr-1.5" /> Back to Dashboard
      </button>
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">Report a Campus Issue</h1>
      <p className="text-sm text-gray-500 mb-6">Help facilities technicians find and fix the issue quickly.</p>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className={`${card} space-y-5`}>
            <h2 className="font-bold text-gray-900 text-sm">1. Issue Particulars</h2>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Issue Summary <span className="text-red-500">*</span></label>
              <input className={field} required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Broken desk chair or Wi-Fi offline" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Category</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.name} type="button" onClick={() => setCategory(c.name)}
                    className={`py-2 px-2.5 rounded-lg border flex items-center gap-2 ${
                      category === c.name ? "border-blue-600 bg-blue-50 text-blue-700 font-semibold" : "border-gray-200 hover:border-gray-300 text-gray-700"
                    }`}
                  >
                    <i className={`fa-solid ${c.icon}`} /> {c.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Detailed Description</label>
              <textarea className={field} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Noise, smoke, specific row or desk…" />
            </div>
          </div>

          <div className={card}>
            <h2 className="font-bold text-gray-900 text-sm mb-3"><i className="fa-solid fa-camera text-blue-600 mr-1.5" /> Photo Evidence <span className="text-[11px] font-normal text-gray-400">(optional)</span></h2>
            <label className="block border-2 border-dashed border-gray-200 hover:border-blue-400 rounded-lg p-4 text-center cursor-pointer bg-gray-50/50 transition">
              {preview ? (
                <img src={preview} alt="Preview" className="mx-auto h-32 object-cover rounded" />
              ) : (
                <>
                  <i className="fa-solid fa-cloud-arrow-up text-blue-600 text-xl mb-1" />
                  <div className="text-xs font-semibold text-gray-700">Tap to add a photo</div>
                  <div className="text-[10px] text-gray-400">JPG or PNG, compressed automatically</div>
                </>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files[0] || null)} />
            </label>
          </div>
        </div>

        <div className="space-y-6">
          <div className={`${card} space-y-4`}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-900 text-sm">2. Campus Location</h2>
              <span className="text-[11px] px-2 py-0.5 bg-gray-100 text-gray-600 font-semibold rounded-full">Optional</span>
            </div>
            <p className="text-xs text-gray-500 -mt-2">
              Drop a pin on the map, fill in the details yourself, or do both. Pinning fills the fields below for you, and you can still edit them.
            </p>

            <LocationPicker
              pin={pin} place={place} placeLoading={placeLoading}
              building={canonicalBuilding(building)} type={buildingType(building)}
              onPick={handlePick} onClear={clearPin}
            />

            <div className="space-y-3.5 pt-3 border-t border-gray-100">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Building / Place</label>
                <input
                  list="campus-places" className={field} value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  placeholder="Pick from the list or type your own"
                />
                <datalist id="campus-places">
                  {BUILDINGS.map((b) => <option key={b} value={b} />)}
                </datalist>
              </div>

              {roomsOk ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Floor <span className="font-normal text-gray-400">(if applicable)</span></label>
                    <select className={field} value={floor} onChange={(e) => setFloor(e.target.value)}>
                      <option value="">Not applicable</option>
                      {FLOORS.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Room No. <span className="font-normal text-gray-400">(if applicable)</span></label>
                    <input className={field} value={room} onChange={(e) => setRoom(e.target.value)} placeholder="e.g. 204" />
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-gray-500 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                  <i className="fa-solid fa-circle-info mr-1" />
                  Room numbers don't apply to {canonicalBuilding(building)}. Use the landmark field below to add detail.
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Landmark / Area <span className="font-normal text-gray-400">(auto-filled from the pin)</span>
                </label>
                <input className={field} value={place} onChange={(e) => setPlace(e.target.value)} placeholder="e.g. Reading hall, near the entrance" />
              </div>
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex items-center justify-between gap-3">
            <span className="text-[11px] text-gray-500">Initial status: <strong>New</strong></span>
            <div className="flex gap-2">
              <button type="button" onClick={() => navigate("/")} className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700">Cancel</button>
              <button disabled={busy} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-xs font-semibold text-white shadow-sm">
                {busy ? "Submitting…" : "Submit Issue Report"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}