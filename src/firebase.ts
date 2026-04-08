import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAEFVkdYDIXxcWYeDAyxpgMsynyjPxhjqs",
  authDomain: "pass-to-succes.firebaseapp.com",
  projectId: "pass-to-succes",
  storageBucket: "pass-to-succes.firebasestorage.app",
  messagingSenderId: "723336713848",
  appId: "1:723336713848:web:a5cbfc22c09a4a1752bf8d",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
