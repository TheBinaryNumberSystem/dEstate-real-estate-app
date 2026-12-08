import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../services/api.js";
import Loader from "../components/Loader";

function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email; // ✅ Get email from route state

  // Prevent direct access unless user came from SendOtp
  useEffect(() => {
    if (!email) {
      navigate("/send-otp", { replace: true });
    }
  }, [email, navigate]);

  if (!email) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!otp) {
      setError("OTP is required");
      setLoading(false);
      return;
    }

    try {
      const res = await API.post("/otp/verify-otp", {
        email,
        otp,
      });

      console.log("OTP verification successful", res.data);
      navigate("/reset-password", {
        state: { email, otpVerified: true },
        replace: true,
      });
    } catch (err) {
      console.error(
        "OTP Verification error:",
        err.response?.data || err.message
      );
      setError(err.response?.data?.message || "OTP Verification failed");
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
        <h2 className="text-2xl font-bold mb-4">Verify OTP</h2>

        {error && (
          <div className="mb-4 text-red-600 text-sm font-semibold">{error}</div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2" htmlFor="otp">
            OTP
          </label>
          <input
            type="text"
            id="otp"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full p-2 border-2 border-gray-300 rounded"
            placeholder="Enter OTP"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white p-2 font-semibold hover:cursor-pointer rounded ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? (
            <Loader inline size="sm" label="Verifying..." />
          ) : (
            "Verify OTP"
          )}
        </button>
      </form>
    </div>
  );
}

export default VerifyOtp;

// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import API from "../services/api.js";

// function VerifyOtp() {
//   const [email, setEmail] = useState("");
//   const [otp, setOtp] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setLoading(true);

//     if (!email || !otp) {
//       setError("All fields are required");
//       setLoading(false);
//       return;
//     }

//     try {
//       const res = await API.post("/otp/verify-otp", {
//         email,
//         otp,
//       });
//       setEmail("");
//       setOtp("");

//       console.log("OTP verification successful", res.data);
//       navigate("/reset-password");
//     } catch (err) {
//       console.error(
//         "OTP Verification error:",
//         err.response?.data || err.message
//       );
//       setError(err.response?.data?.message || "OTP Verification failed");
//     } finally {
//       setLoading(false); // ✅ Always stop loading regardless of success or error
//     }
//   };

//   return (
//     <div>
//       <form
//         onSubmit={handleSubmit}
//         className="max-w-md mx-auto bg-white p-6 rounded shadow"
//       >
//         <h2 className="text-2xl font-bold mb-4">Verify OTP</h2>

//         {error && (
//           <div className="mb-4 text-red-600 text-sm font-semibold">{error}</div>
//         )}

//         <div className="mb-4">
//           <label className="block text-sm font-medium mb-2" htmlFor="email">
//             Email
//           </label>
//           <input
//             type="email"
//             id="email"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             className="w-full p-2 border-2 border-gray-300 rounded"
//             placeholder="Enter your email"
//             disabled={loading}
//           />
//         </div>

//         <div className="mb-4">
//           <label className="block text-sm font-medium mb-2" htmlFor="otp">
//             OTP
//           </label>
//           <input
//             type="otp"
//             id="otp"
//             value={otp}
//             onChange={(e) => setOtp(e.target.value)}
//             className="w-full p-2 border-2 border-gray-300 rounded"
//             placeholder="Enter OTP"
//             disabled={loading}
//           />
//         </div>

//         <button
//           type="submit"
//           disabled={loading}
//           className={`w-full text-white p-2 rounded ${
//             loading
//               ? "bg-blue-400 cursor-not-allowed"
//               : "bg-blue-600 hover:bg-blue-700"
//           }`}
//         >
//           {loading ? "Verifying..." : "Verify OTP"}
//         </button>
//       </form>
//     </div>
//   );
// }

// export default VerifyOtp;
