import React, { createContext, useState, useEffect } from "react";
import { type User } from "firebase/auth";
import {
  loginWithEmail,
  loginWithGoogle,
  logout as serviceLogout,
  registerStudent,
  registerHR,
  verifySession,
  onAuthChange,
  type UserProfile,
  type StudentRegisterData,
  type HRRegisterData
} from "../services/auth.service";

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (e: string, p: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  registerStudent: (d: StudentRegisterData) => Promise<any>;
  registerHR: (d: HRRegisterData) => Promise<any>;
  refreshProfile: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync profile details from server
  const refreshProfile = async () => {
    try {
      const profile = await verifySession();
      setUserProfile(profile);
    } catch (err) {
      console.error("[AuthContext] Failed to retrieve server user session profile:", err);
      setUserProfile(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthChange(async (user) => {
      setLoading(true);
      setCurrentUser(user);
      if (user) {
        // Fetch matching profile details from Firestore
        await refreshProfile();
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const handleLogin = async (e: string, p: string) => {
    setLoading(true);
    try {
      const user = await loginWithEmail(e, p);
      await refreshProfile();
      return user;
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      await refreshProfile();
      return user;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await serviceLogout();
      setCurrentUser(null);
      setUserProfile(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        login: handleLogin,
        loginWithGoogle: handleGoogleLogin,
        logout: handleLogout,
        registerStudent,
        registerHR,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
