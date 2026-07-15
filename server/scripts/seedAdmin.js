/**
 * Admin Seeding Script
 * 
 * Run ONCE from the terminal to create the first admin account.
 * 
 * Usage:
 *   cd server
 *   node scripts/seedAdmin.js
 * 
 * This script will:
 *   1. Create a Firebase Authentication user
 *   2. Create a Firestore profile with role: "admin", status: "active"
 * 
 * After running, the admin can log in from /admin-login
 */
const dotenv = require("dotenv");
dotenv.config();

const { auth, db, FieldValue } = require("../src/config/firebase");

// ─── Configure these before running ─────────────────────────────
const ADMIN_EMAIL = "manoj@elevate.com";
const ADMIN_PASSWORD = "Manoj@2305!";   // Change this immediately after first login
const ADMIN_NAME = "System Admin";
// ─────────────────────────────────────────────────────────────────

async function seedAdmin() {
  console.log("\n🔧 Elevate Admin Seeding Script\n");

  try {
    // 1. Create Firebase Auth user (or get existing)
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(ADMIN_EMAIL);
      console.log(`✅ Firebase Auth user already exists: ${userRecord.uid}`);
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        userRecord = await auth.createUser({
          email: ADMIN_EMAIL,
          password: ADMIN_PASSWORD,
          displayName: ADMIN_NAME,
        });
        console.log(`✅ Firebase Auth user created: ${userRecord.uid}`);
      } else {
        throw err;
      }
    }

    // 2. Create Firestore profile
    const docRef = db.collection("users").doc(userRecord.uid);
    const existing = await docRef.get();

    if (existing.exists) {
      console.log("✅ Firestore profile already exists — updating role to admin.");
      await docRef.update({
        role: "admin",
        status: "active",
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else {
      await docRef.set({
        uid: userRecord.uid,
        email: ADMIN_EMAIL,
        displayName: ADMIN_NAME,
        firstName: "System",
        lastName: "Admin",
        role: "admin",
        status: "active",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      console.log("✅ Firestore admin profile created.");
    }

    console.log("\n──────────────────────────────────────");
    console.log(`  Admin Email:    ${ADMIN_EMAIL}`);
    console.log(`  Admin Password: ${ADMIN_PASSWORD}`);
    console.log(`  UID:            ${userRecord.uid}`);
    console.log("──────────────────────────────────────");
    console.log("\n⚠️  Change the password after first login!\n");

    process.exit(0);
  } catch (err) {
    console.error("❌ Admin seeding failed:", err.message);
    process.exit(1);
  }
}

seedAdmin();
