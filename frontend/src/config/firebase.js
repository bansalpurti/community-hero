import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC2myeRMj7OdLpMBZMzwM7Nlbgf60h9QJU",
  authDomain: "civicquest-ai.firebaseapp.com",
  databaseURL: "https://civicquest-ai-default-rtdb.firebaseio.com",
  projectId: "civicquest-ai",
  storageBucket: "civicquest-ai.firebasestorage.app",
  messagingSenderId: "13113368354",
  appId: "1:13113368354:web:6a8013e09269328157cf7b",
  measurementId: "G-W621MT4D5X"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;