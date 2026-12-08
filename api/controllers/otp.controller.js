import Otp from "../models/otp.model.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// 1. Send OTP
export const sendOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    // Check if OTP was sent within the last 1 minute
    const existingOtp = await Otp.findOne({ email }).sort({ createdAt: -1 });

    if (existingOtp) {
      const now = new Date();
      const elapsedMs = now - existingOtp.createdAt;
      const waitMs = 60 * 1000 - elapsedMs;

      if (waitMs > 0) {
        const waitSeconds = Math.ceil(waitMs / 1000);
        return res.status(429).json({
          success: false,
          message: `Please wait ${waitSeconds} seconds before requesting a new OTP.`,
          waitSeconds,
        });
      }
    }

    // Generate new OTP
    const otp = generateOTP();

    // Delete all previous OTPs
    await Otp.deleteMany({ email });

    // Save new OTP
    const newOtp = new Otp({ email, otp });
    await newOtp.save();

    // Send OTP email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset OTP",
      text: `Your OTP is ${otp}. It is valid for 5 minutes.`,
    });

    res.status(200).json({ success: true, message: "OTP sent to email" });
  } catch (error) {
    console.error("Error in sendOtp:", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};

// 2. Verify OTP
export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  try {
    // Find the latest OTP entry for this email
    const latestOtp = await Otp.findOne({ email }).sort({ createdAt: -1 });

    // Check if no OTP found
    if (!latestOtp) {
      return res.status(400).json({
        success: false,
        message: "No OTP found. Please request a new one.",
      });
    }

    // Check if OTP is expired (older than 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    if (latestOtp.createdAt < fiveMinutesAgo) {
      await Otp.deleteMany({ email }); // clean up expired OTP
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new one.",
      });
    }

    // Check if OTP matches
    if (latestOtp.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }

    // OTP is valid — delete all OTPs for this email
    await Otp.deleteMany({ email });

    // Update user verification status and timestamp of last otp verification
    await User.updateOne(
      { email },
      {
        isOtpVerified: true,
        otpVerifiedAt: new Date(),
      }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified",
    });
  } catch (error) {
    console.error("Error in verifyOtp:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error,
    });
  }
};

// 3. Reset Password
export const resetPassword = async (req, res) => {
  const { email, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Check OTP verification
    if (!user.isOtpVerified || !user.otpVerifiedAt) {
      return res.status(403).json({
        success: false,
        message: "OTP verification required to perform this action.",
      });
    }

    // Check if within 5 minutes
    const fiveMinutesAgo = new Date(Date.now() - 1 * 60 * 1000);
    if (user.otpVerifiedAt < fiveMinutesAgo) {
      return res.status(403).json({
        success: false,
        message: "Time up! Verify with OTP again.",
      });
    }

    // Check if new password is same as old password
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "Please enter a new password",
      });
    }

    // Reset password
    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    user.password = hashedPassword;
    user.isOtpVerified = false;
    user.otpVerifiedAt = undefined; // clean up
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Error in resetPassword:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error,
    });
  }
};
