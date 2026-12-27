// src/api/axiosSetup.ts
import axios, { AxiosInstance, AxiosRequestHeaders } from "axios";
import { getTokenFromCookies } from "./cookies";

let cachedToken: string | null = null;

/**
 * Call this on logout to ensure the stale token is
 * never reused if another user logs in the same session.
 */
export const invalidateTokenCache = () => {
  cachedToken = null;
};

// Fetch token from cookies or cache
const fetchToken = async (): Promise<string | null> => {
  if (cachedToken) return cachedToken;

  const tokenData = await getTokenFromCookies();
  cachedToken = tokenData?.token ?? null;
  return cachedToken;
};

const BASE_URL =
  (process.env.REACT_APP_BASE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "http://localhost:8000") + "/api";

// Create Axios instances
export const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export const axiosMultipartInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {},
});

export const axiosAuthInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Generic function to add interceptor to any instance
const addAuthInterceptor = (instance: AxiosInstance) => {
  instance.interceptors.request.use(
    async config => {
      const token = await fetchToken();

      // Ensure headers exist and are mutable
      if (!config.headers || typeof config.headers === "function") {
        config.headers = {} as AxiosRequestHeaders;
      }

      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }

      return config;
    },
    error => Promise.reject(error),
  );
};

// Attach interceptor to both instances
addAuthInterceptor(axiosAuthInstance);
addAuthInterceptor(axiosMultipartInstance);
