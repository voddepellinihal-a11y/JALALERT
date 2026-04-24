import { useState } from "react";

export default function ComplaintForm() {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState("Dirty Water");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // 📍 GET LOCATION
  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => alert("Location permission denied ❌")
    );
  };

  // 🚀 SUBMIT
  const submit = async () => {
    if (!title || !desc) {
      alert("Please fill all fields ❗");
      return;
    }

    if (!location) {
      alert("Please capture location 📍");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", desc);
    formData.append("category", category);
    formData.append("lat", location.lat.toString());
    formData.append("lng", location.lng.toString());

    if (file) formData.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/complaint", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error();

      alert("✅ Complaint submitted");

      // reset
      setTitle("");
      setDesc("");
      setCategory("Dirty Water");
      setFile(null);
      setPreview(null);
      setLocation(null);

    } catch {
      alert("❌ Submission failed");
    }
  };

  return (
    <div className="flex justify-center items-center mt-10 px-4">

      <div className="card w-full max-w-md shadow-lg">

        <h2 className="text-xl font-bold mb-4 text-center">
          📢 Report Issue
        </h2>

        {/* TITLE */}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full p-3 mb-3 rounded-lg 
          bg-white text-black placeholder-gray-500"
        />

        {/* DESCRIPTION */}
        <textarea
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description"
          className="w-full p-3 mb-3 rounded-lg 
          bg-white text-black placeholder-gray-500"
        />

        {/* CATEGORY */}
        <label className="text-sm text-muted mb-1 block">
          Category
        </label>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full p-3 mb-4 rounded-lg 
          bg-white text-black border border-gray-300
          focus:outline-none focus:ring-2 focus:ring-blue-500"
          
        >
          <option value="Dirty Water">Dirty Water</option>
          <option value="Pipe Block">Pipe Block</option>
          <option value="Leakage">Leakage</option>
          <option value="No Supply">No Supply</option>
        </select>

        {/* LOCATION */}
        <button
          onClick={getLocation}
          className="btn-success w-full mb-3"
        >
          📍 {location ? "Location Captured" : "Get Location"}
        </button>

        {location && (
          <p className="text-sm text-green-300 mb-3">
            📍 {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </p>
        )}

        {/* IMAGE */}
        <input
          type="file"
          className="mb-2 text-sm"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setFile(f);
              setPreview(URL.createObjectURL(f));
            }
          }}
        />

        {/* PREVIEW */}
        {preview && (
          <img
            src={preview}
            alt="preview"
            className="w-full mt-2 rounded-lg"
          />
        )}

        {/* SUBMIT */}
        <button
          onClick={submit}
          className="btn-primary w-full mt-4"
        >
          🚀 Submit Complaint
        </button>

      </div>
    </div>
  );
}