import { bucket } from "../config/firebase.js";
import { v4 as uuidv4 } from "uuid";

// Helper to upload a single file buffer to Firebase Storage and return a public URL
const uploadOne = (fileBuffer, destinationPath, contentType) => {
  return new Promise((resolve, reject) => {
    // We attach a download token so we can build a public access URL
    const token = uuidv4();
    const blob = bucket.file(destinationPath);

    const stream = blob.createWriteStream({
      metadata: {
        contentType,
        metadata: { firebaseStorageDownloadTokens: token },
      },
      resumable: false,
    });

    stream.on("error", (err) => reject(err));
    stream.on("finish", async () => {
      const url =
        `https://firebasestorage.googleapis.com/v0/b/${bucket.name}` +
        `/o/${encodeURIComponent(destinationPath)}?alt=media&token=${token}`;
      resolve({ url, path: destinationPath });
    });

    stream.end(fileBuffer);
  });
};

export const uploadListingImages = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No files uploaded" });
    }
    if (req.files.length > 6) {
      return res
        .status(400)
        .json({ success: false, message: "Max 6 images allowed" });
    }

    // Build folder: listings/<userId>/<timestamp>-<index>.<ext>
    const userId = req.user._id.toString();
    const timestamp = Date.now();

    const uploads = req.files.map((file, idx) => {
      // derive extension
      const ext = file.originalname.includes(".")
        ? file.originalname.split(".").pop()
        : "jpg";
      const dest = `listings/${userId}/${timestamp}-${idx}.${ext}`;
      return uploadOne(file.buffer, dest, file.mimetype);
    });

    const results = await Promise.all(uploads); // [{url, path}, ...]
    const urls = results.map((r) => r.url);

    res.status(200).json({
      success: true,
      message: "Images uploaded",
      count: urls.length,
      urls,
      // Optional: return paths too so you can delete later
      files: results, // [{url, path}]
    });
  } catch (error) {
    console.error("Error in uploadListingImages:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};