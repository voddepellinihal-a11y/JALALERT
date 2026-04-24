import { useEffect, useState } from "react";

export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);
  const [zoom, setZoom] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");

  // 🔄 FETCH DATA
  const fetchData = () => {
    fetch("http://127.0.0.1:8000/complaints")
      .then((res) => res.json())
      .then((d) => {
        const sorted = d.sort((a: any, b: any) => b.votes - a.votes);
        setData(sorted);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 👍 FIXED UPVOTE FUNCTION
  const upvote = async (id: number) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login to vote ❌");
      return;
    }

    try {
      const fd = new FormData();
      fd.append("id", id.toString());
      fd.append("token", token);

      const res = await fetch("http://127.0.0.1:8000/upvote", {
        method: "POST",
        body: fd,
      });

      // 🔴 HANDLE SERVER ERRORS
      if (!res.ok) {
        if (res.status === 401) {
          alert("Session expired, login again ❌");
          localStorage.clear();
          window.location.href = "/login";
          return;
        }
        throw new Error("Failed");
      }

      const result = await res.json();

      if (result.msg === "Already voted") {
        alert("You already voted ⚠️");
        return;
      }

      // ✅ SUCCESS → REFRESH DATA
      fetchData();

    } catch (err) {
      console.error(err);
      alert("Upvote failed ❌");
    }
  };

  // 🔍 FILTER
  const filtered =
    filter === "All"
      ? data
      : data.filter((c) => c.category === filter);

  return (
    <div className="p-10 max-w-6xl mx-auto text-white">

      <h1 className="text-3xl font-bold mb-6 text-center">
        📊 Issues Dashboard
      </h1>

      {/* 🔍 FILTER */}
      <div className="mb-6 flex justify-center">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="p-2 rounded bg-white text-black"
        >
          <option>All</option>
          <option>Dirty Water</option>
          <option>Pipe Block</option>
          <option>Leakage</option>
          <option>No Supply</option>
        </select>
      </div>

      {/* EMPTY */}
      {filtered.length === 0 && (
        <p className="text-center text-gray-300">
          No complaints found 🚫
        </p>
      )}

      {/* GRID */}
      <div className="grid md:grid-cols-3 gap-6">

        {filtered.map((c) => (
          <div key={c.id} className="card shadow-lg">

            <h3 className="font-bold text-lg mb-1">
              {c.title}
            </h3>

            <p className="text-muted text-sm mb-2">
              {c.description}
            </p>

            <p className="text-sm">
              📍 {c.lat.toFixed(3)}, {c.lng.toFixed(3)}
            </p>

            <p className="text-sm">
              🏷 {c.category}
            </p>

            {/* IMAGE */}
            {c.image && (
              <img
                src={`http://127.0.0.1:8000/uploads/${c.image}`}
                className="w-full mt-3 rounded cursor-pointer"
                onClick={() =>
                  setZoom(`http://127.0.0.1:8000/uploads/${c.image}`)
                }
              />
            )}

            {/* 👍 UPVOTE */}
            <button
              onClick={() => upvote(c.id)}
              className="btn-primary w-full mt-3"
            >
              👍 {c.votes} Upvote
            </button>

            <p className="text-xs mt-2 opacity-70">
              Status: {c.status || "pending"}
            </p>

          </div>
        ))}

      </div>

      {/* IMAGE MODAL */}
      {zoom && (
        <div
          className="fixed inset-0 bg-black/80 flex justify-center items-center z-50"
          onClick={() => setZoom(null)}
        >
          <img
            src={zoom}
            className="max-w-[90%] max-h-[90%] rounded"
          />
        </div>
      )}

    </div>
  );
}