import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
    },
    otp: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 300, // Auto-delete after 5 minutes
    },
  },
  { timestamps: true, strict: "throw" } // Enforce strict schema to prevent extra fields
);

export default mongoose.model("otp", otpSchema);
