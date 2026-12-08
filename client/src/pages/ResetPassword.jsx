import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../services/api.js";
import Loader from "../components/Loader";

function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email; // ✅ Get email from route state
  const otpVerified = location.state?.otpVerified;

  // Prevent direct access without verified OTP flow
  useEffect(() => {
    if (!email || !otpVerified) {
      navigate("/send-otp", { replace: true });
    }
  }, [email, otpVerified, navigate]);

  if (!email || !otpVerified) return null;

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
    <div className="px-4 py-10 sm:py-16">
      <form
        onSubmit={handleSubmit}
        className="max-w-md mx-auto bg-white p-5 sm:p-6 rounded shadow"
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
          {loading ? (
            <Loader inline size="sm" label="Resetting..." />
          ) : (
            "Reset Password"
          )}
        </button>
      </form>
    </div>
  );
}

export default ResetPassword;
