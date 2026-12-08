import admin from "firebase-admin";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccount = JSON.parse(
  readFileSync(path.resolve(__dirname, "firebase-service-account.json"), "utf-8")
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: "destate2025-62f9c.firebasestorage.app",
});

const bucket = admin.storage().bucket();
export { bucket };

// import admin from "firebase-admin";

// const {
//   FIREBASE_PROJECT_ID,
//   FIREBASE_CLIENT_EMAIL,
//   FIREBASE_PRIVATE_KEY,
//   FIREBASE_STORAGE_BUCKET,
// } = process.env;

// // If your PRIVATE KEY includes literal "\n", replace them with real newlines:
// const privateKey = FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

// admin.initializeApp({
//   credential: admin.credential.cert({
//     projectId: FIREBASE_PROJECT_ID,
//     clientEmail: FIREBASE_CLIENT_EMAIL,
//     privateKey,
//   }),
//   storageBucket: FIREBASE_STORAGE_BUCKET,
// });

// export const bucket = admin.storage().bucket();
