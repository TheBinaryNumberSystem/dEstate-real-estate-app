import "./config/env.js";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.route.js";
import otpRouter from "./routes/otp.route.js";
import listingRouter from "./routes/listing.route.js";
import uploadRouter from "./routes/upload.route.js";
import cors from "cors";

const app = express(); // <-- THIS MUST COME FIRST before using `app`

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// Trust reverse proxy headers (Render/Railway) so secure cookies work behind TLS termination
app.set("trust proxy", 1);

// Enable CORS
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true, // Allow cookies if you're using them
  })
);

// Middleware
app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, status: "ok" });
});

// Routes
app.use("/api/user", userRouter);
app.use("/api/otp", otpRouter);
app.use("/api/listing", listingRouter);
app.use("/api/upload", uploadRouter);

// ✅ Protected Route (middleware applied here)
// app.use("/api/user/me", verifyToken, getCurrentUser);

// Custom error handler (MUST be after routes)
app.use((err, req, res, next) => {
  let statusCode = err.status || 500;
  let message = err.message || "Something went wrong";

  res.status(statusCode).json({
    success: false,
    status: statusCode,
    message,
  });
});

const PORT = process.env.PORT || 3000;

// DB Connection and Server Start
mongoose
  .connect(process.env.MONGO)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB Connection Failed", err);
  });
