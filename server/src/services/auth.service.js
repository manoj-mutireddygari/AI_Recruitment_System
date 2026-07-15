/**
 * Auth Service (Server-side)
 * 
 * Handles Firestore user profile creation during registration.
 * Firebase Authentication creates the auth account on the CLIENT.
 * This service only manages the Firestore profile document.
 */
const { db, FieldValue } = require("../config/firebase");
const { ConflictError, InternalError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const USERS_COLLECTION = "users";

/**
 * Create a student profile in Firestore.
 * Called after Firebase Authentication creates the auth account on the client.
 * 
 * @param {string} uid — Firebase Auth UID
 * @param {object} data — { firstName, lastName, email, phone, college, degree, branch, graduationYear, linkedin, github }
 */
const createStudentProfile = async (uid, data) => {
  const docRef = db.collection(USERS_COLLECTION).doc(uid);

  // Guard: prevent overwrite if profile already exists
  const existing = await docRef.get();
  if (existing.exists) {
    throw new ConflictError("A profile already exists for this account");
  }

  const profile = {
    uid,
    email:          data.email,
    displayName:    `${data.firstName} ${data.lastName}`.trim(),
    firstName:      data.firstName,
    lastName:       data.lastName,
    role:           "student",
    status:         "active", // Students are immediately active
    phone:          data.phone          || null,
    college:        data.college        || null,
    degree:         data.degree         || null,
    branch:         data.branch         || null,
    graduationYear: data.graduationYear || null,
    linkedin:       data.linkedin       || null,
    github:         data.github         || null,
    createdAt:      FieldValue.serverTimestamp(),
    updatedAt:      FieldValue.serverTimestamp(),
  };

  await docRef.set(profile);
  logger.info(`[AuthService] Student profile created: ${uid}`);
  return { uid, ...profile };
};

/**
 * Create an HR profile in Firestore.
 * Status is set to "pending" — admin must approve before HR can access the dashboard.
 */
const createHRProfile = async (uid, data) => {
  const docRef = db.collection(USERS_COLLECTION).doc(uid);

  const existing = await docRef.get();
  if (existing.exists) {
    throw new ConflictError("A profile already exists for this account");
  }

  const profile = {
    uid,
    email:       data.email,
    displayName: `${data.firstName} ${data.lastName}`.trim(),
    firstName:   data.firstName,
    lastName:    data.lastName,
    role:        "hr",
    status:      "pending", // HR requires admin approval
    company:     data.company     || null,
    designation: data.designation || null,
    department:  data.department  || null,
    phone:       data.phone       || null,
    createdAt:   FieldValue.serverTimestamp(),
    updatedAt:   FieldValue.serverTimestamp(),
  };

  await docRef.set(profile);
  logger.info(`[AuthService] HR profile created (pending): ${uid}`);
  return { uid, ...profile };
};

/**
 * Get user profile from Firestore.
 * Returns null if not found (does NOT throw — caller decides how to handle).
 */
const getUserProfile = async (uid) => {
  const doc = await db.collection(USERS_COLLECTION).doc(uid).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

module.exports = {
  createStudentProfile,
  createHRProfile,
  getUserProfile,
};
