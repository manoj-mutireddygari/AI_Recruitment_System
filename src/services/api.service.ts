/**
 * Axios API Service Client
 * 
 * Configured with baseURL pointing to the Express backend.
 * Automatically attaches the current Firebase ID Token as a Bearer token
 * in the Authorization header of every outgoing request.
 * 
 * Registers response interceptors to handle:
 *  - 401 Unauthorized → auto logout
 *  - Global error toast mappings
 */
import axios from "axios";
import { getCurrentIdToken, logout } from "./auth.service";

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "/api" : "http://localhost:3001/api");

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000, // 120s timeout for AI generation support
});

// ── Request Interceptor ──────────────────────────────────────────
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await getCurrentIdToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn("[API Service] Failed to retrieve authentication token:", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ─────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle expired or revoked token (401 Unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.warn("[API Service] Token expired/invalid. Purging session…");
      try {
        await logout();
        window.location.href = "/student-login"; // fallback redirect
      } catch (err) {
        console.error("[API Service] Logout failure:", err);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
