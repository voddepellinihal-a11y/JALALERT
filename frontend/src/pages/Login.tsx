import { useState } from "react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const fd = new FormData();
    fd.append("email", email);
    fd.append("password", password);

    const res = await fetch("http://127.0.0.1:8000/login", {
      method: "POST",
      body: fd,
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);

      alert("Login successful ✅");

      // 🔥 FORCE RELOAD (IMPORTANT)
      window.location.href = "/";
    } else {
      alert("Invalid credentials ❌");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="card max-w-md w-full">

        <h2 className="text-xl mb-4">Login</h2>

        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 mb-2 bg-white text-black rounded"
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-2 mb-3 bg-white text-black rounded"
        />

        <button onClick={login} className="btn-primary w-full">
          Login
        </button>

      </div>
    </div>
  );
}