/**
 * Firebase Admin SDK Configuration
 * 
 * Initializes the Firebase Admin app using the modern modular SDK (v11+ / v12+).
 * Exports db (Firestore), auth (Auth), and FieldValue for server operations.
 */
const { initializeApp, getApps, cert } = require("firebase-admin/app");
const { getFirestore, FieldValue }    = require("firebase-admin/firestore");
const { getAuth }                     = require("firebase-admin/auth");
const dotenv                          = require("dotenv");

dotenv.config();

// Validate required environment variables at startup
const REQUIRED_ENV = ["FIREBASE_PROJECT_ID", "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY"];
const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length > 0) {
  console.error(`[Firebase] Missing required environment variables: ${missing.join(", ")}`);
  console.error("[Firebase] Copy server/.env.example to server/.env and fill in your Firebase credentials.");
  process.exit(1);
}

// Initialize only once (guards against hot-reload double-init)
if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Private key newlines are escaped in .env — restore them
      privateKey:  process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    }),
  });
}

const db   = getFirestore();
const auth = getAuth();

// Firestore settings — disable deprecated timestamp behavior
db.settings({ ignoreUndefinedProperties: true });

module.exports = { db, auth, FieldValue };
