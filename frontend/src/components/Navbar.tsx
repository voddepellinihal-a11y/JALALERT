import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [role, setRole] = useState(localStorage.getItem("role"));

  useEffect(() => {
    const interval = setInterval(() => {
      setRole(localStorage.getItem("role"));
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="flex justify-between p-4 bg-black text-white">

      <h1>💧 JalAlert</h1>

      <div className="flex gap-4">

        <Link to="/">Home</Link>
        <Link to="/complaint">Report</Link>
        <Link to="/dashboard">Dashboard</Link>

        {!role && <Link to="/login">Login</Link>}
        {!role && <Link to="/register">Register</Link>}

        {role === "admin" && <Link to="/admin">Admin</Link>}

        {role && (
          <button onClick={logout} className="text-red-400">
            Logout
          </button>
        )}

      </div>
    </div>
  );
}