/**
 * User Service (Server-side)
 * 
 * CRUD operations on Firestore user profiles.
 * Admin-facing operations like status changes live here.
 */
const { db, FieldValue } = require("../config/firebase");
const { NotFoundError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const USERS_COLLECTION = "users";

/**
 * Get user profile by UID.
 * Throws NotFoundError if profile doesn't exist.
 */
const getUserById = async (uid) => {
  const doc = await db.collection(USERS_COLLECTION).doc(uid).get();
  if (!doc.exists) throw new NotFoundError("User profile");
  return { id: doc.id, ...doc.data() };
};

/**
 * Update user profile fields.
 * Only updates the provided fields — does not overwrite the entire document.
 * 
 * @param {string} uid
 * @param {object} updates — allowed fields only (caller must sanitize)
 */
const updateProfile = async (uid, updates) => {
  const docRef = db.collection(USERS_COLLECTION).doc(uid);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("User profile");

  // Never allow role or status to be updated via this method
  const { role, status, uid: _uid, createdAt, ...safeUpdates } = updates;

  await docRef.update({
    ...safeUpdates,
    updatedAt: FieldValue.serverTimestamp(),
  });

  logger.info(`[UserService] Profile updated: ${uid}`);
  return { id: uid, ...doc.data(), ...safeUpdates };
};

/**
 * Update user account status (Admin only).
 * Used for: approving HR accounts, suspending users.
 * 
 * @param {string} uid
 * @param {"active" | "pending" | "suspended"} newStatus
 */
const updateUserStatus = async (uid, newStatus) => {
  const validStatuses = ["active", "pending", "suspended", "rejected"];
  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}`);
  }

  const docRef = db.collection(USERS_COLLECTION).doc(uid);

  return await db.runTransaction(async (transaction) => {
    const doc = await transaction.get(docRef);
    if (!doc.exists) throw new NotFoundError("User profile");

    const currentStatus = doc.data().status;
    if (currentStatus === newStatus) {
      return { id: uid, status: newStatus, unchanged: true };
    }

    transaction.update(docRef, {
      status:    newStatus,
      updatedAt: FieldValue.serverTimestamp(),
    });

    logger.info(`[UserService] Status changed via Transaction: ${uid} → ${newStatus}`);
    return { id: uid, status: newStatus };
  });
};

/**
 * List users by role (Admin view).
 * Supports filtering by status.
 */
const listUsersByRole = async (role, status = null) => {
  let query = db.collection(USERS_COLLECTION).where("role", "==", role);
  if (status) {
    query = query.where("status", "==", status);
  }
  const snapshot = await query.get();
  const users = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  
  // Sort in-memory to bypass composite index requirement
  users.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt._seconds ? a.createdAt._seconds * 1000 : a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt._seconds ? b.createdAt._seconds * 1000 : b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
  return users;
};

module.exports = {
  getUserById,
  updateProfile,
  updateUserStatus,
  listUsersByRole,
};
