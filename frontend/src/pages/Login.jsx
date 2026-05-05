import { useState } from "react";
import { login } from "../services/authService";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
  try {
    setLoading(true);
    await login(email, password);

    // Redirect to dashboard
    navigate("/");
  } catch (err) {
    alert(err.message);
  } finally {
    setLoading(false);
  }
};

  return (
  <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA]">
    <div className="bg-white shadow-md rounded-xl p-8 w-full max-w-sm">
      <h2 className="text-2xl font-semibold text-[#0A0A0F] mb-6 text-center">
        Login
      </h2>

      <input
        className="border border-gray-200 p-2 mb-3 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-pink-400"
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="border border-gray-200 p-2 mb-4 w-full rounded-md focus:outline-none focus:ring-2 focus:ring-pink-400"
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button
        className="w-full text-white p-2 rounded-md font-medium transition-all"
        style={{
          background:
            "linear-gradient(135deg, #F59E0B 0%, #EC4899 55%, #BE185D 100%)",
        }}
        onClick={handleLogin}
        disabled={loading}
      >
        {loading ? "Logging in..." : "Login"}
      </button>
    </div>
  </div>
);
}