import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

// Attach token from localStorage on every request
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("vitrin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize error shape: backend always sends { success:false, message }
axiosClient.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "خطای غیرمنتظره‌ای رخ داد";
    if (error?.response?.status === 401) {
      // token invalid/expired -> clear session and notify AuthContext to log out
      localStorage.removeItem("vitrin_token");
      localStorage.removeItem("vitrin_user");
      window.dispatchEvent(new Event("vitrin:unauthorized"));
    }
    return Promise.reject({
      status: error?.response?.status,
      message,
      raw: error?.response?.data,
    });
  },
);

// Helper to build a public asset URL for an uploaded filename
export const assetUrl = (filename) => {
  if (!filename) return "";
  if (filename.startsWith("http")) return filename;
  return `${SERVER_URL}/upload/${filename}`;
};

export default axiosClient;
