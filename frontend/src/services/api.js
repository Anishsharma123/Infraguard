
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Keep the admin key in memory only.
// Do not store it in localStorage or sessionStorage.
let adminKey = "";

export const setAdminKey = (key) => {
  adminKey = key.trim();
};

export const clearAdminKey = () => {
  adminKey = "";
};

export const hasAdminKey = () => Boolean(adminKey);

// Attach the key only to requests made through this API instance.
api.interceptors.request.use((config) => {
  if (adminKey) {
    config.headers["x-admin-key"] = adminKey;
  }

  return config;
});

export default api;
