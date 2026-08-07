import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
import {
  getAuth,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCCEZ90Sb1J2GaGzRKQWHwD42biumfVTas",
  authDomain: "only4trial-64b90.firebaseapp.com",
  projectId: "only4trial-64b90",
  storageBucket: "only4trial-64b90.firebasestorage.app",
  messagingSenderId: "287533211650",
  appId: "1:287533211650:web:a11c6b2c2fc9f7b63d871b",
  measurementId: "G-WZY2YDC5WT"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
