const { initializeApp, cert, applicationDefault, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

if (!getApps().length) {
  if (process.env.NODE_ENV === "production") {
    initializeApp({
      credential: applicationDefault(),
    });
  } else {
    const serviceAccount = require("../serviceAccountKey.json");

    initializeApp({
      credential: cert(serviceAccount),
    });
  }
}

const db = getFirestore();
const auth = getAuth();

module.exports = { db, auth };