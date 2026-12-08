import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../services/api.js";

function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email; // ✅ Get email from route state

  // Prevent direct access without email
  useEffect(() => {
    if (!email) {
      navigate("/send-otp");
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!newPassword) {
      setError("New password is required");
      setLoading(false);
      return;
    }

    try {
      const res = await API.post("/otp/reset-password", {
        email,
        newPassword,
      });

      console.log("Password reset successful", res.data);
      navigate("/login"); // ✅ Go to login page after successful reset
    } catch (err) {
      console.error("Password Reset error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Password reset failed");
      navigate("/send-otp");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="max-w-md mx-auto bg-white p-6 rounded shadow"
      >
        <h2 className="text-2xl font-bold mb-4">Reset Password</h2>

        {error && (
          <div className="mb-4 text-red-600 text-sm font-semibold">{error}</div>
        )}

        <div className="mb-4">
          <label
            className="block text-sm font-medium mb-2"
            htmlFor="newPassword"
          >
            New Password
          </label>
          <input
            type="password"
            id="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full p-2 border-2 border-gray-300 rounded"
            placeholder="Enter new password"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white p-2 rounded ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
}

export default ResetPassword;
