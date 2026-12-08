import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useDispatch } from "react-redux";
import { setUser } from "../slices/userSlice";
import Loader from "../components/Loader";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await API.post(
        "/user/login",
        { username, password },
        { withCredentials: true }
      );

      if (res.data?.success) {
        dispatch(setUser(res.data.user));
        navigate("/profile");
      } else {
        setError("Login failed");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
      console.error(
        "From client\\src\\pages\\Login.jsx: ",
        err.response?.data || err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-10 sm:py-16">
      <form
        onSubmit={handleSubmit}
        className="max-w-md mx-auto bg-white p-5 sm:p-6 rounded shadow"
      >
        <h2 className="text-2xl font-bold mb-4">Login</h2>

        {error && (
          <div className="mb-4 text-red-600 text-sm font-semibold">{error}</div>
        )}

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
          className={`w-full text-white font-semibold p-2 rounded ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? <Loader inline size="sm" label="Logging in..." /> : "Login"}
        </button>

        <Link
          to="/register"
          className="block mt-4 text-center text-blue-600 hover:underline"
        >
          Don't have an account?
        </Link>

        <Link
          to="/send-otp"
          className="block mt-2 text-center text-blue-600 hover:underline"
        >
          Forgot Password?
        </Link>
      </form>
    </div>
  );
}

export default Login;
