import { auth, provider, db } from "./firebase.js";

import {
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

// Firestore से Message पढ़ना
const docRef = doc(db, "website", "home");
const docSnap = await getDoc(docRef);

if (docSnap.exists()) {
    const data = docSnap.data();

    document.getElementById("title").innerText =
        data.title || "Only4trial";

    document.getElementById("message").innerText =
        data.message || "Welcome";
}

// Google Login
document.getElementById("googleLogin").onclick = async () => {

    try {

        const result = await signInWithPopup(auth, provider);

        alert("Welcome " + result.user.displayName);

    } catch (e) {

        alert(e.message);

    }

};

// Guest Login
document.getElementById("guestLogin").onclick = () => {

    alert("Welcome Guest");

};
