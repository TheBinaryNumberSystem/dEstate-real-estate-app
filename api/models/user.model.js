import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      default: "Your Name",
      match: [
        /^[a-zA-Z]+([ ][a-zA-Z]+)*$/,
        "Name must contain only letters, spaces",
      ],
    },
    userType: {
      type: String,
      enum: ["renter", "buyer", "seller", "broker"],
      default: "renter",
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [
        /^[a-z]+[0-9]*$/,
        "Username must not contain spaces or special characters and must start with lowercase letters and may be followed by digits only",
      ],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Please enter a valid email address",
      ],
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^\+?[0-9]\d{1,14}$/, "Please enter a valid phone number"],
    },
    password: {
      type: String,
      required: true,
    },
    avatar: {
      data: Buffer, // when user uploads an image, stored here
      contentType: String, // store MIME type (e.g., "image/png")
      url: {
        type: String,
        default:
          "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png",
      },
    },
    isOtpVerified: {
      type: Boolean,
      default: false,
    },
    otpVerifiedAt: {
      type: Date, // 🕒 Timestamp for when OTP was verified
    },
    // 🔥 NEW: Add this field
    passwordChangedAt: {
      type: Date,
      default: Date.now, // Set current time when user is created
    },
  },
  { timestamps: true, strict: "throw" } // Enforce strict schema to prevent extra fields
);

// 🔥 NEW: Add this middleware to automatically update passwordChangedAt when password is modified
userSchema.pre("save", function (next) {
  // Only update if password field was modified (not on other field updates)
  if (this.isModified("password") && !this.isNew) {
    this.passwordChangedAt = Date.now();
  }
  next();
});

// can reuse User in the same file before exporting
// const User = mongoose.model("User", userSchema);
// export default User;

export default mongoose.model("User", userSchema);
