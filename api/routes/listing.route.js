// import express from "express";
// import {
//   createListing,
//   deleteListing,
//   getAllListings,
//   getListing,
//   getMyListings,
//   updateListing,
// } from "../controllers/listing.controller.js";
// import { verifyToken } from "../utils/verifyToken.js";

// const router = express.Router();

// const multer = require("multer");

// const upload = multer({ storage: multer.memoryStorage() });
// // memoryStorage because we will send files directly to Firebase, not local disk

// // Protect this route
// router.post("/create-listing", verifyToken, createListing);
// router.get("/get-listing/:id", getListing);
// router.get("/get-my-listings", verifyToken, getMyListings);
// router.get("/get-all-listings", getAllListings);
// router.put("/update-listing/:id", verifyToken, updateListing);
// router.delete("/delete-listing/:id", verifyToken, deleteListing);

// export default router;

////////////////////////////////////////////////
import express from "express";
import multer from "multer";
import {
  createListing,
  deleteAllListings,
  deleteListing,
  deleteListingImages,
  getAllListings,
  getListing,
  getMyListings,
  updateListing,
} from "../controllers/listing.controller.js";
import { verifyToken } from "../utils/verifyToken.js";

const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });
// memoryStorage -> send files directly to Firebase

// Protect + upload
router.post(
  "/create-listing",
  verifyToken,
  upload.array("images", 6),
  createListing
);
router.get("/get-listing/:id", getListing);
router.get("/get-my-listings", verifyToken, getMyListings);
router.get("/get-all-listings", getAllListings);
// router.put("/update-listing/:id", verifyToken, updateListing);
router.patch(
  "/update-listing/:id",
  verifyToken,
  upload.array("images", 6),
  updateListing
);
router.put("/delete-listing-images/:id", verifyToken, deleteListingImages);
router.delete("/delete-listing/:id", verifyToken, deleteListing);
router.delete("/delete-all-listings", verifyToken, deleteAllListings);

export default router;
