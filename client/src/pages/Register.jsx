import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api.js";
import Loader from "../components/Loader";

function Register() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!username || !email || !phone || !password) {
      setError("Username, email, phone, and password are required");
      setLoading(false);
      return;
    }

    try {
      const res = await API.post("/user/register", {
        ...(name.trim() ? { name: name.trim() } : {}),
        username,
        email,
        phone,
        password,
      });
      setName("");
      setUsername("");
      setEmail("");
      setPhone("");
      setPassword("");

      console.log("register success", res.data);
      navigate("/login");
    } catch (err) {
      console.error("Registration error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false); // ✅ Always stop loading regardless of success or error
    }
  };

  return (
    <div className="px-4 py-10 sm:py-16">
      <form
        onSubmit={handleSubmit}
        className="max-w-md mx-auto bg-white p-5 sm:p-6 rounded shadow"
      >
        <h2 className="text-2xl font-bold mb-4">Register</h2>

        {error && (
          <div className="mb-4 text-red-600 text-sm font-semibold">{error}</div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2" htmlFor="name">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border-2 border-gray-300 rounded"
            placeholder="Enter your full name"
            disabled={loading}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2" htmlFor="username">
            Username
          </label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 border-2 border-gray-300 rounded"
            placeholder="Enter your username"
            disabled={loading}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2" htmlFor="email">
            Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border-2 border-gray-300 rounded"
            placeholder="Enter your email"
            disabled={loading}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2" htmlFor="phone">
            Phone
          </label>
          <input
            type="tel"
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-2 border-2 border-gray-300 rounded"
            placeholder="Enter your phone number"
            disabled={loading}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2" htmlFor="password">
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border-2 border-gray-300 rounded"
            placeholder="Enter your password"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white font-semibold hover:cursor-pointer p-2 rounded ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? (
            <Loader inline size="sm" label="Registering..." />
          ) : (
            "Register"
          )}
        </button>

        <Link
          to="/login"
          className="block mt-4 text-center text-blue-600 hover:underline"
        >
          Have an account?
        </Link>
      </form>
    </div>
  );
}

export default Register;
