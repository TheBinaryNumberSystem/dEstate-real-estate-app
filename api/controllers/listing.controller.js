import Listing from "../models/listing.model.js";
import { getStorage } from "firebase-admin/storage";

const extractStorageFilePath = (imgUrl, bucketName) => {
  if (!imgUrl || typeof imgUrl !== "string") return null;
  try {
    if (imgUrl.includes(`/${bucketName}/`)) {
      return decodeURIComponent(imgUrl.split(`/${bucketName}/`)[1].split("?")[0]);
    }
    const urlObj = new URL(imgUrl);
    const encoded = urlObj.pathname.split("/o/")[1];
    if (encoded) {
      return decodeURIComponent(encoded.split("?")[0]);
    }
  } catch {
    return null;
  }
  return null;
};

const deleteStorageImages = async (urls) => {
  if (!urls || urls.length === 0) return;
  const bucket = getStorage().bucket();
  await Promise.all(
    urls.map(async (imgUrl) => {
      try {
        const filePath = extractStorageFilePath(imgUrl, bucket.name);
        if (filePath) {
          await bucket.file(filePath).delete();
        }
      } catch (err) {
        console.warn("Image deletion failed for:", imgUrl, err.message);
      }
    })
  );
};

export const createListing = async (req, res) => {
  try {
    // 🔒 Ensure user is logged in
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    // const { title, price, location, specialFeatures, ...rest } = req.body;

    // // 🛠️ Validate specialFeatures limit (max 5)
    // if (specialFeatures && specialFeatures.length > 5) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "You can add up to 5 special features only.",
    //   });
    // }

    const {
      title,
      price,
      location,
      specialFeatures: rawSpecialFeatures,
      commonFeatures: rawCommonFeatures,
      images: _ignoredImages,
      ...rest
    } = req.body;

    // normalize specialFeatures
    const specialFeatures = !rawSpecialFeatures
      ? []
      : Array.isArray(rawSpecialFeatures)
      ? rawSpecialFeatures
      : [rawSpecialFeatures];

    const commonFeatures = !rawCommonFeatures
      ? []
      : Array.isArray(rawCommonFeatures)
      ? rawCommonFeatures
      : [rawCommonFeatures];

    if (specialFeatures.length > 5) {
      return res.status(400).json({
        success: false,
        message: "You can add up to 5 special features only.",
      });
    }

    // 🖼️ Handle image uploads (max 6 files handled by multer)
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      const bucket = getStorage().bucket();

      const uploadPromises = req.files.map(async (file) => {
        const fileName = `listings/${Date.now()}-${file.originalname}`;
        const fileUpload = bucket.file(fileName);

        await fileUpload.save(file.buffer, {
          metadata: { contentType: file.mimetype },
        });

        // Make file public OR generate signed URL
        await fileUpload.makePublic();
        return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
      });

      imageUrls = await Promise.all(uploadPromises);
    }

    // ✅ Create new listing
    const newListing = new Listing({
      ...rest,
      title,
      price,
      location,
      specialFeatures,
      commonFeatures,
      images: imageUrls,
      user: req.user._id,
    });

    await newListing.save();

    // 🔄 Populate user info before sending response
    await newListing.populate("user", "name email phone");

    res.status(201).json({
      success: true,
      message: "Listing created successfully!",
      data: newListing,
    });
  } catch (error) {
    console.error("Error in createListing:", error);
    let msg = error.message;

    if (msg.includes("strict mode is set to throw")) {
      msg = msg.replace(" and strict mode is set to throw.", "");
    }

    res.status(500).json({
      success: false,
      message: "Error in createListing!",
      error: msg,
    });
  }
};

export const deleteListingImages = async (req, res) => {
  try {
    const { id } = req.params; // listing ID
    const { imagesToDelete } = req.body; // array of image URLs

    if (
      !imagesToDelete ||
      !Array.isArray(imagesToDelete) ||
      imagesToDelete.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one image URL to delete",
      });
    }

    const listing = await Listing.findById(id);
    if (!listing) {
      return res
        .status(404)
        .json({ success: false, message: "Listing not found" });
    }

    // 🔒 Ensure only owner can delete images
    if (listing.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    // Filter out the images from MongoDB
    const remainingImages = listing.images.filter(
      (img) => !imagesToDelete.includes(img)
    );

    // Delete from Firebase Storage
    await deleteStorageImages(imagesToDelete);

    // Save updated listing
    listing.images = remainingImages;
    await listing.save();

    res.status(200).json({
      success: true,
      message: "Selected images deleted successfully",
      data: listing,
    });
  } catch (error) {
    console.error("Error in deleteListingImages:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting images",
      error: error.message,
    });
  }
};

export const getListing = async (req, res) => {
  try {
    const { id } = req.params; // ✅ take id from URL
    // const listing = await Listing.findById(id);
    const listing = await Listing.findById(id).populate(
      "user",
      "name email phone userType"
    ); // only select necessary fields

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    res.status(200).json({
      success: true,
      data: listing,
    });
  } catch (error) {
    console.error("Error in getListing: ", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

export const getMyListings = async (req, res) => {
  try {
    const userId = req.user._id; // logged-in user id from JWT/session

    // const listings = await Listing.find({ user: userId });
    // 🔄 Find listings for this user and populate user details
    const listings = await Listing.find({ user: userId }).populate(
      "user",
      "name email phone userType"
    );

    res.status(200).json({
      success: true,
      totalListings: listings.length,
      listedby: { userId, name: req.user.name },
      listings: listings,
    });
  } catch (error) {
    console.error("Error in getMyListings:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      errorMessage: error.message,
    });
  }
};

export const getAllListings = async (req, res) => {
  try {
    // const listings = await Listing.find();
    // 🔄 Fetch all listings and populate user details
    const listings = await Listing.find().populate(
      "user",
      "name email phone userType"
    );
    const total = await Listing.countDocuments();
    res
      .status(200)
      .json({ success: true, totalListings: total, data: listings });
  } catch (error) {
    console.error("Error in getAllListings: ", error);
    res.status(500).json({ success: false, message: "Server error", error });
  }
};

export const updateListing = async (req, res) => {
  try {
    // 1. Check user is login
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    // 2. read listing id from params
    const listingId = req.params.id;

    // 3. find the listing from db
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    // 4. Check loggedin user and listing user is same
    if (listing.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this listing",
      });
    }

    // 5. Update the listing
    // 5.1 Check if req.body has field(s) to update or empty
    if (
      Object.keys(req.body).length === 0 &&
      (!req.files || req.files.length === 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    // 5.2 Validate Protected Fields
    const protectedFields = ["user", "_id", "createdAt", "updatedAt"];
    for (const field of protectedFields) {
      if (field in req.body) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be updated!`,
        });
      }
    }

    // 5.3 Validate required fields (e.g., title, price, location)
    const requiredFields = ["title", "price", "location"];
    for (const field of requiredFields) {
      if (field in req.body && !req.body[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} is required and cannot be empty!`,
        });
      }
    } //NEED TO HANDLE DATA TYPE FOR PRICE AS IT'S NUMBER

    // 5.4 Handle common features
    if (req.body.commonFeatures) {
      let commonFeatures = req.body.commonFeatures;
      if (!Array.isArray(commonFeatures)) {
        commonFeatures = [commonFeatures];
      }
      req.body.commonFeatures = commonFeatures;
    }

    // 5.5 Handle Special Features Updates
    if (req.body.specialFeatures) {
      let specialFeatures = req.body.specialFeatures;
      if (!Array.isArray(specialFeatures)) {
        specialFeatures = [specialFeatures];
      }
      if (specialFeatures.length > 5) {
        return res.status(400).json({
          success: false,
          message: "You can add up to 5 special features only.",
        });
      }
      req.body.specialFeatures = specialFeatures;
    }

    // 5.6 Handle images safely:
    // - If req.body.images is explicitly provided, keep those URLs and delete removed ones from Storage
    // - If req.files are uploaded, append them while respecting max 6 total images
    const hasExplicitImages = Object.prototype.hasOwnProperty.call(
      req.body,
      "images"
    );
    let baseImages = listing.images || [];
    let removedImages = [];

    if (hasExplicitImages) {
      const requestedImages = Array.isArray(req.body.images)
        ? req.body.images
        : req.body.images
        ? [req.body.images]
        : [];
      removedImages = baseImages.filter(
        (img) => !requestedImages.includes(img)
      );
      baseImages = requestedImages;
    }

    if (req.files && req.files.length > 0) {
      const availableSlots = 6 - baseImages.length;
      if (availableSlots <= 0) {
        return res.status(400).json({
          success: false,
          message: "This listing already has the maximum of 6 images.",
        });
      }

      if (req.files.length > availableSlots) {
        return res.status(400).json({
          success: false,
          message: `You can upload a maximum of ${availableSlots} more image(s).`,
        });
      }

      const oversizedFiles = req.files.filter((f) => f.size > 5 * 1024 * 1024);
      if (oversizedFiles.length > 0) {
        const names = oversizedFiles.map((f) => f.originalname).join(", ");
        return res.status(400).json({
          success: false,
          message: `Upload failed! The following file(s) exceed 5 MB: ${names}`,
        });
      }

      const bucket = getStorage().bucket();
      const uploadPromises = req.files.map(async (file) => {
        try {
          const fileName = `listings/${Date.now()}-${file.originalname}`;
          const fileUpload = bucket.file(fileName);

          await fileUpload.save(file.buffer, {
            metadata: { contentType: file.mimetype },
          });

          await fileUpload.makePublic();
          return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
        } catch (error) {
          console.error(`Image upload failed: ${file.originalname}`, error);
          throw error;
        }
      });

      try {
        const newImageUrls = await Promise.all(uploadPromises);
        req.body.images = baseImages.concat(newImageUrls);
      } catch {
        return res.status(500).json({
          success: false,
          message: "Failed to upload one or more images. Please try again.",
        });
      }
    } else {
      req.body.images = baseImages;
    }

    if (removedImages.length > 0) {
      await deleteStorageImages(removedImages);
    }

    // 5.4 Handle empty or null fields (decide whether to allow, reject, or ignore)
    for (const key in req.body) {
      if (key === "images") continue; // skip images — handled in Case A/B/C

      const value = req.body[key];

      // Delete if explicitly empty or null
      if (value === "" || value === null) {
        delete req.body[key];
      }
    }

    // 5.4 Compare old and new values → detect changed fields only
    const updateData = {};

    for (const key in req.body) {
      if (key === "images") continue; // Skip images — handled in Case A/B/C
      if (!req.body.hasOwnProperty(key)) continue;

      const newValue = req.body[key];
      const oldValue = listing[key];

      // Skip undefined or null values
      if (newValue === undefined || newValue === null) continue;

      // For arrays → compare stringified versions
      if (Array.isArray(newValue) && Array.isArray(oldValue)) {
        if (JSON.stringify(newValue) !== JSON.stringify(oldValue)) {
          updateData[key] = newValue;
        }
      }
      // For objects → deep compare (if needed)
      else if (
        typeof newValue === "object" &&
        newValue !== null &&
        JSON.stringify(newValue) !== JSON.stringify(oldValue)
      ) {
        updateData[key] = newValue;
      }
      // For primitive types (string, number, boolean)
      else if (newValue !== oldValue) {
        updateData[key] = newValue;
      }
    }

    // 5.5 Construct the update object dynamically (only changed fields)
    const updateObject = { ...updateData };

    // Then handle images (already finalized by Case A/B/C)
    if (req.body.images && Array.isArray(req.body.images)) {
      updateObject.images = req.body.images;
    }

    // 5.6 Update the listing in the database
    const updatedListing = await Listing.findByIdAndUpdate(
      listingId,
      { $set: updateObject },
      { new: true, runValidators: true }
    );

    // 5.7 Fetch the updated listing (for response clarity)
    const finalListing = await Listing.findById(listingId)
      .populate("user", "username email name") // optional — if you want to return user info
      .lean(); // optional — returns plain JS object for cleaner response

    // 5.8 Send response back with success message and updated data
    return res.status(200).json({
      success: true,
      message: "Listing updated successfully.",
      data: finalListing || updatedListing,
    });
  } catch (error) {
    console.error("Error in updateListing: ", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      errorMessage: error.message,
    });
  }
};

export const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    if (req.user.id !== listing.user.toString()) {
      return res.status(401).json({
        success: false,
        message: "You can only delete your own listings",
      });
    }

    // 🗑️ Delete images from Firebase Storage
    if (listing.images && listing.images.length > 0) {
      await deleteStorageImages(listing.images);
    }

    await Listing.findByIdAndDelete(req.params.id);
    res.status(200).json({
      success: true,
      message: "Listing has been deleted",
    });
  } catch (error) {
    console.error("Error in deleteListing: ", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      errorMessage: error.message,
    });
  }
};

export const deleteAllListings = async (req, res) => {
  try {
    const userListings = await Listing.find({ user: req.user._id });
    const imageUrls = userListings.flatMap((listing) => listing.images || []);
    if (imageUrls.length > 0) {
      await deleteStorageImages(imageUrls);
    }

    await Listing.deleteMany({ user: req.user._id });
    res.status(200).json({
      success: true,
      message: "All of your listings have been deleted",
    });
  } catch (error) {
    console.error("Error in deleteAllListings: ", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      errorMessage: error.message,
    });
  }
};
