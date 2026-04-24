import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import  * as L from "leaflet";

// 🔥 FIX: Leaflet icons not loading in Vite
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// 🎨 CATEGORY COLORS → CUSTOM ICONS
const getIcon = (color: string) =>
  new L.Icon({
    iconUrl: `https://maps.google.com/mapfiles/ms/icons/${color}-dot.png`,
    iconSize: [32, 32],
  });

export default function AdminDashboard() {
  const [data, setData] = useState<any[]>([]);
  const token = localStorage.getItem("token");

  const fetchData = () => {
    fetch("http://127.0.0.1:8000/complaints")
      .then(res => res.json())
      .then(d => setData(d));
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🛠 STATUS UPDATE
  const updateStatus = async (id: number, status: string) => {
    const fd = new FormData();
    fd.append("id", id.toString());
    fd.append("status", status);
    fd.append("token", token || "");

    await fetch("http://127.0.0.1:8000/update-status", {
      method: "POST",
      body: fd,
    });

    fetchData();
  };

  // 📤 ADMIN IMAGE UPLOAD
  const upload = async (id: number, file: File) => {
    const fd = new FormData();
    fd.append("id", id.toString());
    fd.append("token", token || "");
    fd.append("file", file);

    await fetch("http://127.0.0.1:8000/admin-upload", {
      method: "POST",
      body: fd,
    });

    fetchData();
  };

  // 🎨 CATEGORY COLOR LOGIC
  const getColor = (cat: string) => {
    if (cat === "Dirty Water") return "red";
    if (cat === "Leakage") return "blue";
    if (cat === "Pipe Block") return "green";
    return "orange";
  };

  return (
    <div className="p-6 text-white">

      <h1 className="text-3xl mb-4 text-center">
        🛠️ Admin Dashboard
      </h1>

      {/* 🗺️ MAP */}
      <MapContainer
        center={[17.385, 78.4867]}
        zoom={12}
        style={{ height: "350px", borderRadius: "12px" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {data.map(c => (
          <Marker
            key={c.id}
            position={[c.lat, c.lng]}
            icon={getIcon(getColor(c.category))}
          >
            <Popup>
              <b>{c.title}</b><br />
              {c.category}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* 📦 CARDS */}
      <div className="grid md:grid-cols-2 gap-6 mt-6">

        {data.map(c => (
          <div key={c.id} className="card shadow-lg">

            <h3 className="font-bold text-lg">{c.title}</h3>
            <p className="text-sm">{c.description}</p>

            <p className="text-xs mt-1">
              📍 {c.lat}, {c.lng}
            </p>

            <p className="text-xs">
              🏷 {c.category}
            </p>

            {/* 📸 SIDE BY SIDE IMAGES */}
            <div className="flex gap-2 mt-3">

              {c.image && (
                <img
                  src={`http://127.0.0.1:8000/uploads/${c.image}`}
                  className="w-1/2 rounded"
                />
              )}

              {c.admin_image && (
                <img
                  src={`http://127.0.0.1:8000/uploads/${c.admin_image}`}
                  className="w-1/2 rounded border-2 border-green-400"
                />
              )}

            </div>

            {/* 📤 UPLOAD */}
            <input
              type="file"
              className="mt-2 text-sm"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) upload(c.id, f);
              }}
            />

            {/* 📊 STATUS */}
            <p className="mt-2 text-sm">
              Status: <b>{c.status}</b>
            </p>

            {/* 🔘 STATUS BUTTONS */}
            <div className="grid grid-cols-2 gap-2 mt-2">

              <button
                onClick={() => updateStatus(c.id, "pending")}
                className="btn-secondary text-xs"
              >
                Pending
              </button>

              <button
                onClick={() => updateStatus(c.id, "in progress")}
                className="btn-primary text-xs"
              >
                In Progress
              </button>

              <button
                onClick={() => updateStatus(c.id, "solved")}
                className="btn-success text-xs"
              >
                Solved
              </button>

              <button
                onClick={() => updateStatus(c.id, "reopen")}
                className="bg-red-500 text-white text-xs rounded"
              >
                Reopen
              </button>

            </div>

          </div>
        ))}

      </div>
    </div>
  );
}