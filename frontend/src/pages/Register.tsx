import { useState } from "react";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [verified, setVerified] = useState(false);

  const sendOtp = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    alert("OTP: " + newOtp);
  };

  const verifyOtp = () => {
    if (otp === generatedOtp) {
      setVerified(true);
      alert("OTP Verified ✅");
    } else {
      alert("Wrong OTP ❌");
    }
  };

  const register = async () => {
    if (!verified) {
      alert("Verify OTP first ❗");
      return;
    }

    await fetch(
      `http://127.0.0.1:8000/register?email=${email}&password=${password}&phone=${phone}`,
      { method: "POST" }
    );

    alert("Registered Successfully 🎉");
  };

  return (
    <div className="flex justify-center items-center min-h-screen px-4">

      <div className="card w-full max-w-md shadow-lg">

        <h2 className="text-2xl font-bold mb-6 text-center text-white">
          📝 Register
        </h2>

        {/* EMAIL */}
        <input
          className="w-full p-3 mb-3 rounded bg-white text-black placeholder-gray-500"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* PHONE */}
        <input
          className="w-full p-3 mb-3 rounded bg-white text-black placeholder-gray-500"
          placeholder="Phone"
          onChange={(e) => setPhone(e.target.value)}
        />

        {/* PASSWORD */}
        <input
          className="w-full p-3 mb-3 rounded bg-white text-black placeholder-gray-500"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* OTP */}
        <input
          className="w-full p-3 mb-4 rounded bg-white text-black placeholder-gray-500"
          placeholder="Enter OTP"
          onChange={(e) => setOtp(e.target.value)}
        />

        {/* SEND OTP */}
        <button
          onClick={sendOtp}
          className="btn-primary w-full mb-3"
        >
          📩 Send OTP
        </button>

        {/* VERIFY OTP */}
        <button
          onClick={verifyOtp}
          className="btn-success w-full mb-3"
        >
          ✅ Verify OTP
        </button>

        {/* REGISTER */}
        <button
          onClick={register}
          className="btn-secondary w-full"
        >
          🚀 Register
        </button>

      </div>
    </div>
  );
}