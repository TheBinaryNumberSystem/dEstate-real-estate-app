import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBaxkNqchx8zsoptrt9NSEYLQbnj3ZneFs",
  authDomain: "destate2025-62f9c.firebaseapp.com",
  projectId: "destate2025-62f9c",
  storageBucket: "destate2025-62f9c.firebasestorage.app",
  messagingSenderId: "755923628513",
  appId: "1:755923628513:web:11ff838ab30470ffa362a0",
  measurementId: "G-2ZG4FL02JQ",
};

export const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);

// 🔑 Anonymous authentication for Firebase Storage uploads
const auth = getAuth(app);
signInAnonymously(auth)
  .then(() => console.log("Signed in anonymously to Firebase"))
  .catch((error) => console.error("Anonymous sign-in failed:", error));
