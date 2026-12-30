import axios from "axios";
import { shouldClearAdminSession } from "./sessionPolicy";
import { API_BASE_URL } from "../config/urls";

// Single axios instance for the admin console.
// API base URL is read from the centralized config (src/config/urls.js).
export { API_BASE_URL };

export const TOKEN_KEY = "nexcraft_admin_token";
export const USER_KEY = "nexcraft_admin_user";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Public auth endpoints must remain usable without an existing admin token.
const PUBLIC_AUTH_PATHS = Object.freeze([
  "/api/admin/auth/login",
  "/api/admin/auth/forgot-password/request",
  "/api/admin/auth/forgot-password/reset",
  "/api/admin/auth/invitation/validate",
  "/api/admin/auth/signup-otp",
  "/api/admin/auth/register",
]);

function isPublicAuthRequest(url = "") {
  const path = String(url).split("?")[0];
  return PUBLIC_AUTH_PATHS.some(
    (publicPath) => path === publicPath || path.endsWith(publicPath),
  );
}

apiClient.interceptors.request.use((config) => {
  const hasExplicitAuthorization =
    typeof config.headers?.get === "function"
      ? Boolean(config.headers.get("Authorization"))
      : Boolean(config.headers?.Authorization);

  if (!hasExplicitAuthorization && !isPublicAuthRequest(config.url)) {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (shouldClearAdminSession(error.response?.status)) {
      const hadSession = Boolean(localStorage.getItem(TOKEN_KEY));
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      if (hadSession && !error.config?.url?.endsWith("/admin/auth/login")) {
        window.dispatchEvent(new Event("nexcraft:unauthorized"));
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
