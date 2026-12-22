import axios, { type InternalAxiosRequestConfig } from "axios";
import { clearSession, getSession, loginPath } from "../services/session";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5189/api";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getSession()?.token;

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);
// Response interceptor
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getSession()) {
      clearSession();
      window.location.href = loginPath(window.location.pathname, window.location.search);
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
