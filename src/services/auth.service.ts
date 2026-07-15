/**
 * Frontend Auth Service
 *
 * Handles all Firebase Authentication operations on the client side.
 * Firestore profile creation happens via the backend API (not directly).
 */
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth } from "../config/firebase";
import { apiClient } from "./api.service";

// ── Google OAuth Provider ─────────────────────────────────────────
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// ── Types ─────────────────────────────────────────────────────────
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: "student" | "hr" | "admin" | null;
  status: "active" | "pending" | "suspended" | "rejected" | null;
  company?: string | null;
  phone?: string | null;
  profileExists: boolean;
}

export interface StudentRegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  college?: string;
  degree?: string;
  branch?: string;
  graduationYear?: string;
  linkedin?: string;
  github?: string;
  password: string;
}

export interface HRRegisterData {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  designation?: string;
  department?: string;
  phone?: string;
  password: string;
}

// ── Login ─────────────────────────────────────────────────────────
export const loginWithEmail = async (email: string, password: string) => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
};

export const loginWithGoogle = async () => {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
};

// ── Registration ──────────────────────────────────────────────────
export const registerStudent = async (data: StudentRegisterData) => {
  // 1. Create Firebase Auth account
  const credential = await createUserWithEmailAndPassword(auth, data.email, data.password);
  const user = credential.user;

  // 2. Set display name in Firebase Auth
  await updateProfile(user, {
    displayName: `${data.firstName} ${data.lastName}`.trim(),
  });

  // 3. Create Firestore profile via backend API
  const { password: _pw, ...profileData } = data;
  const response = await apiClient.post("/auth/register-student", profileData);

  return { user, profile: response.data.data };
};

export const registerHR = async (data: HRRegisterData) => {
  // 1. Create Firebase Auth account
  const credential = await createUserWithEmailAndPassword(auth, data.email, data.password);
  const user = credential.user;

  // 2. Set display name
  await updateProfile(user, {
    displayName: `${data.firstName} ${data.lastName}`.trim(),
  });

  // 3. Create Firestore HR profile (status: pending) via backend
  const { password: _pw, ...profileData } = data;
  const response = await apiClient.post("/auth/register-hr", profileData);

  return { user, profile: response.data.data };
};

// ── Session Verification ──────────────────────────────────────────
export const verifySession = async (): Promise<UserProfile> => {
  const response = await apiClient.get("/auth/verify-session");
  return response.data.data;
};

// ── Logout ────────────────────────────────────────────────────────
export const logout = async () => {
  await signOut(auth);
};

// ── Get Current ID Token ──────────────────────────────────────────
export const getCurrentIdToken = async (): Promise<string | null> => {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken(true); // Force refresh
};

// ── Auth State Observer ───────────────────────────────────────────
export const onAuthChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};
