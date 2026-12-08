import sharp from "sharp";
import path from "path";
import fs from "fs";

export async function convertToJPG(inputPath) {
  try {
    // Generate output path with .jpg extension
    const outputPath = path.join(
      path.dirname(inputPath),
      path.parse(inputPath).name + ".jpg"
    );

    // Convert and save
    await sharp(inputPath)
      .jpeg({ quality: 90 }) // Force JPG format
      .toFile(outputPath);

    // Optionally delete the original file if not needed
    if (inputPath !== outputPath && fs.existsSync(inputPath)) {
      fs.unlinkSync(inputPath);
    }

    return outputPath;
  } catch (err) {
    console.error("Error converting image:", err);
    throw err;
  }
}
