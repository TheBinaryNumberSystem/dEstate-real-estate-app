import express from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  deleteUser,
  updateUser,
} from "../controllers/user.controller.js";
import { verifyToken } from "../utils/verifyToken.js";
import upload from "../utils/upload.js";

const router = express.Router();

const blockNonPost = (req, res, next) => {
  if (req.method !== "POST") {
    return res
      .status(405)
      .json({ success: false, message: "Invalid HTTP method!" });
  }
  next();
};

// Apply middleware before routes of same method
router.use(["/register", "/login", "/logout"], blockNonPost);

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", verifyToken, getCurrentUser);
router.put("/update", verifyToken, upload.single("avatar"), updateUser);
router.post("/logout", logoutUser);
router.delete("/delete", verifyToken, deleteUser);

export default router;
