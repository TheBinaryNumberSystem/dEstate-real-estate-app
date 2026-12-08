import multer from "multer";

const storage = multer.memoryStorage(); // keep files in memory to pipe to Firebase

export const uploadImages = multer({
  storage,
  limits: { files: 6, fileSize: 5 * 1024 * 1024 }, // max 6 files, 5MB each
  fileFilter: (req, file, cb) => {
    // const ok = /^image\/(jpe?g|png|webp)$/i.test(file.mimetype);
    const ok = /^image\/(jpe?g|png|webp|heic|heif)$/i.test(file.mimetype);

    cb(
      ok ? null : new Error("Only image files (jpg, png, webp) are allowed"),
      ok
    );
  },
}).array("images", 6); // field name: images
