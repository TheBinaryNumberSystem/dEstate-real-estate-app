import express from "express";
import { verifyToken } from "../utils/verifyToken.js";
import { uploadImages } from "../uploads/uploadImages.js";
import { uploadListingImages } from "../controllers/upload.controller.js";

const router = express.Router();

router.post("/images", verifyToken, uploadImages, uploadListingImages);

export default router;
