// utils/verifyToken.js
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const verifyToken = async (req, res, next) => {
  try {
    // Only check cookies
    const token = req.cookies.access_token;

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized - No token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if user still exists in database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Check if password was changed after token was issued
    if (user.passwordChangedAt) {
      const passwordChangedTimestamp = Math.floor(
        user.passwordChangedAt.getTime() / 1000
      );

      if (decoded.iat < passwordChangedTimestamp) {
        return res.status(401).json({
          success: false,
          message:
            "Token invalid. Password was recently changed. Please login again.",
        });
      }
    }

    req.userId = decoded.id;
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - Invalid or expired token",
      });
    }
    console.error("Error in verifyToken: ", err);
    return res.status(500).json({
      success: false,
      message: "Server error: " + err.message,
    });
  }
};

// import jwt from "jsonwebtoken";
// import User from "../models/user.model.js"; // Add this import

// export const verifyToken = async (req, res, next) => {
//   try {
//     const token = req.cookies.access_token;

//     if (!token) {
//       return res.status(401).json({ success: false, message: "Unauthorized" });
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     // Check if user still exists in database
//     const user = await User.findById(decoded.id);
//     if (!user) {
//       return res
//         .status(404)
//         .json({ success: false, message: "User not found" });
//     }

//     req.userId = decoded.id;
//     next();
//   } catch (err) {
//     if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
//       return res.status(403).json({ success: false, message: "Invalid token" });
//     }
//     return res.status(500).json({ success: false, message: "Server error" });
//   }
// };
