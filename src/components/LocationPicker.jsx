import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import icon from "leaflet/dist/images/marker-icon.png";
import iconRetina from "leaflet/dist/images/marker-icon-2x.png";
import shadow from "leaflet/dist/images/marker-shadow.png";
import { CAMPUS_CENTER } from "../lib/constants";

// Fix Leaflet's default marker icon under Vite
L.Icon.Default.mergeOptions({ iconUrl: icon, iconRetinaUrl: iconRetina, shadowUrl: shadow });

function ClickHandler({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.setView([target.lat, target.lng], 19);
  }, [target, map]);
  return null;
}

export default function LocationPicker({ pin, place, placeLoading, building, type, onPick, onClear }) { 
  const [focus, setFocus] = useState(null);

  function useGPS() {
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const here = { lat: p.coords.latitude, lng: p.coords.longitude };
        setFocus(here);
        onPick(here);
      },
      () => alert("Could not get your location. Tap the map instead.")
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-gray-600">
        <span className="font-medium">
          <i className="fa-regular fa-hand-pointer text-blue-600 mr-1" /> Tap the map to drop a pin (drag to adjust)
        </span>
        <div className="flex items-center gap-3">
          <button type="button" onClick={useGPS} className="text-blue-600 font-semibold hover:underline text-[11px]">
            <i className="fa-solid fa-location-crosshairs" /> My location
          </button>
          {pin && (
            <button type="button" onClick={onClear} className="text-red-600 font-semibold hover:underline text-[11px]">
              <i className="fa-solid fa-xmark" /> Clear
            </button>
          )}
        </div>
      </div>

      <MapContainer
        center={CAMPUS_CENTER} zoom={17} maxZoom={19}
        className="h-64 rounded-xl border border-gray-300 z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <ClickHandler onPick={onPick} />
        <FlyTo target={focus} />
        {pin && (
          <Marker
            position={[pin.lat, pin.lng]}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const ll = e.target.getLatLng();
                onPick({ lat: ll.lat, lng: ll.lng });
              },
            }}
          />
        )}
      </MapContainer>

            <div className="flex items-start gap-2 text-xs rounded-lg bg-gray-50 border border-gray-200 px-3 py-2">
        <i className="fa-solid fa-location-dot text-blue-600 mt-0.5" />
        {!pin ? (
          <span className="text-gray-500">No pin yet (optional)</span>
        ) : placeLoading ? (
          <span className="text-gray-500">Finding place…</span>
        ) : (
          <div>
            <strong>{building || place || "Pinned location"}</strong>
            {type && (
              <span className="ml-2 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">{type}</span>
            )}
            {place && place !== building && <div className="text-gray-500">{place}</div>}
            <div className="text-[10px] text-gray-400 mt-0.5">{pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}</div>
          </div>
        )}
      </div>
    </div>
  );
}