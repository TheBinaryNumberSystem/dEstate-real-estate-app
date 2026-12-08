import { getStorage, ref, deleteObject } from "firebase/storage";
import { app } from "../config/firebase.config.js";

export const deleteImagesFromFirebase = async (imageUrls) => {
  if (!imageUrls || imageUrls.length === 0) return;

  const deletePromises = imageUrls.map(async (url) => {
    try {
      // Extract the file path from the Firebase URL
      // Firebase URLs format: https://firebasestorage.googleapis.com/v0/b/{bucket}/o/{path}?alt=media&token={token}

      const urlObj = new URL(url);
      const pathEncoded = urlObj.pathname.split("/o/")[1];

      if (!pathEncoded) {
        console.warn(`Invalid Firebase URL: ${url}`);
        return;
      }

      // Decode the path
      const filePath = decodeURIComponent(pathEncoded.split("?")[0]);

      // Create reference and delete
      const fileRef = ref(storage, filePath);
      await deleteObject(fileRef);

      console.log(`Deleted: ${filePath}`);
    } catch (error) {
      console.error(`Failed to delete image: ${url}`, error);
      // Don't throw - continue deleting other images even if one fails
    }
  });

  await Promise.allSettled(deletePromises);
};
