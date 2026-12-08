import mongoose from "mongoose";
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.route.js";
import otpRouter from "./routes/otp.route.js";
import listingRouter from "./routes/listing.route.js";
import uploadRouter from "./routes/upload.route.js";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express(); // <-- THIS MUST COME FIRST before using `app`

// Enable CORS
app.use(
  cors({
    origin: "http://localhost:5173", // Allow your frontend origin
    credentials: true, // Allow cookies if you're using them
  })
);

// Middleware
app.use(express.json());
app.use(cookieParser());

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

// DB Connection and Server Start
mongoose
  .connect(process.env.MONGO)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(3000, () => {
      console.log("Server running on port 3000");
    });
  })
  .catch((err) => {
    console.error("DB Connection Failed", err);
  });
