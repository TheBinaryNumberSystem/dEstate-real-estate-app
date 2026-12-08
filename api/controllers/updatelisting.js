export const updateListing = async (req, res) => {
  try {
    console.log("Received ID:", req.params.id);
    const listing = await Listing.findById(req.params.id);
    console.log("Found listing:", listing);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    // Ensure only the owner can update
    if (listing.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own listings",
      });
    }

    // ✅ Prevent restricted fields from being updated
    const protectedFields = ["_id", "user", "createdAt", "updatedAt", "__v"];
    for (const field of protectedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        return res.status(400).json({
          success: false,
          message: `Field ${field} cannot be updated`,
        });
      }
    }

    // ✅ Handle image preservation logic
    let finalImages = [...(listing.images || [])]; // start with existing DB images

    // Case 1: Frontend sent remaining images (those not deleted by user)
    if (req.body.images && req.body.images.length > 0) {
      const keptImages = Array.isArray(req.body.images)
        ? req.body.images
        : [req.body.images];
      // Keep only the ones user retained
      finalImages = finalImages.filter((img) => keptImages.includes(img));
    } else {
      // If frontend sends no images array, assume user kept all
      finalImages = [...(listing.images || [])];
    }

    // Case 2: Upload new images (if any)
    if (req.files && req.files.length > 0) {
      const bucket = getStorage().bucket();

      const uploadPromises = req.files.map(async (file) => {
        const fileName = `listings/${Date.now()}-${file.originalname}`;
        const fileUpload = bucket.file(fileName);

        await fileUpload.save(file.buffer, {
          metadata: { contentType: file.mimetype },
        });

        await fileUpload.makePublic();
        return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
      });

      const newUploadedUrls = await Promise.all(uploadPromises);
      finalImages = [...finalImages, ...newUploadedUrls]; // merge old + new
    }

    // ✅ Prepare update data
    const { _id, user, images, ...updateData } = req.body;
    updateData.images = finalImages; // safely merged images

    // ✅ Check if there are any actual changes
    let isChanged = false;
    for (const key in updateData) {
      const oldVal = listing[key];
      const newVal = updateData[key];
      if (
        oldVal === undefined ||
        JSON.stringify(oldVal) !== JSON.stringify(newVal)
      ) {
        isChanged = true;
        break;
      }
    }

    if (!isChanged) {
      return res.status(400).json({
        success: false,
        message: "Failed! No changes detected in the listing",
      });
    }

    // ✅ Perform the update
    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      listing: updatedListing,
    });
  } catch (error) {
    console.error("Error in updateListing:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      errorMessage: error.message,
    });
  }
};
