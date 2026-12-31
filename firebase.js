// firebase.js
// Centralized Firebase initialization and helpers
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import {
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCCEZ90Sb1J2GaGzRKQWHwD42biumfVTas",
  authDomain: "only4trial-64b90.firebaseapp.com",
  projectId: "only4trial-64b90",
  // corrected storageBucket to the standard host for Firebase Storage
  storageBucket: "only4trial-64b90.appspot.com",
  messagingSenderId: "287533211650",
  appId: "1:287533211650:web:a11c6b2c2fc9f7b63d871b",
  measurementId: "G-WZY2YDC5WT"
};

const app = initializeApp(firebaseConfig);

// exports: db, auth, provider, plus small helper wrappers
export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();

// Helper: single place to call signInWithPopup to ensure same module instance is used
export async function signInWithGooglePopup() {
  return await signInWithPopup(auth, provider);
}

// Helper: sign out the current user
export async function signOutUser() {
  return await signOut(auth);
}

// Helper: read the home doc
export async function getHomeDoc() {
  const ref = doc(db, "website", "home");
  return await getDoc(ref);
}

// Re-export onAuthStateChanged so app.js can listen cleanly to auth state changes
export { onAuthStateChanged };
