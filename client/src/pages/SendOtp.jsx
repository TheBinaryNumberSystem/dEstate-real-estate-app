// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import API from "../services/api.js";

// function SendOtp() {
//   const [email, setEmail] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!email) {
//       setError("Email is required");
//       setLoading(false);
//       return;
//     }

//     try {
//       await API.post("/otp/send-otp", { email });
//       navigate("/verify-otp", { state: { email } }); // Pass email to next step
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to send OTP");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
//       <h2 className="text-2xl font-bold mb-4">Send OTP</h2>

//       {error && <p className="mb-4 text-red-600">{error}</p>}

//       <form onSubmit={handleSubmit}>
//         <input
//           type="email"
//           placeholder="Enter your email"
//           className="w-full p-2 border-2 border-gray-300 rounded mb-4"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           disabled={loading}
//         />
//         <button
//           type="submit"
//           disabled={loading}
//           className={`w-full text-white p-2 rounded ${
//             loading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
//           }`}
//         >
//           {loading ? "Sending OTP..." : "Send OTP"}
//         </button>
//       </form>
//     </div>
//   );
// }

// export default SendOtp;
////////////////////////////////////////////////////////////////////
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api.js";
import Loader from "../components/Loader";

function SendOtp() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const navigate = useNavigate();

  // countdown effect
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email) {
      setError("Email is required");
      setLoading(false);
      return;
    }

    try {
      await API.post("/otp/send-otp", { email });
      navigate("/verify-otp", { state: { email } });
    } catch (err) {
      const waitSeconds = err.response?.data?.waitSeconds;

      if (waitSeconds) {
        // 🚫 don't set error message for rate limit
        setCooldown(waitSeconds);
      } else {
        // ✅ only show real errors (like "User not found")
        const msg = err.response?.data?.message || "Failed to send OTP";
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-10 sm:py-16">
      <div className="max-w-md mx-auto bg-white p-5 sm:p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-4">Send OTP</h2>

        {error && <p className="mb-4 text-red-600">{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full p-2 border-2 border-gray-300 rounded mb-4"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading || cooldown > 0}
          />

          <button
            type="submit"
            disabled={loading || cooldown > 0}
            className={`w-full text-white font-semibold hover:cursor-pointer p-2 rounded ${
              loading || cooldown > 0
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? (
              <Loader inline size="sm" label="Sending OTP..." />
            ) : cooldown > 0 ? (
              `Please wait ${cooldown}s`
            ) : (
              "Send OTP"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SendOtp;
