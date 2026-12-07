import axios from "axios";
import { getToken } from "../auth/token.js";

// Switching between the mock and the real backend only needs a change in .env:
//   VITE_USE_MOCK=true|false
//   VITE_API_BASE_URL=http://localhost:8080/api/v1
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  headers: { Accept: "application/json" },
  timeout: 15000,
});

// In mock mode a custom adapter answers every request in memory. Interceptors below
// still run, so the mock goes through exactly the same token and error code as the real API.
if (USE_MOCK) {
  api.defaults.adapter = (config) => import("./mock/adapter.js").then((m) => m.mockAdapter(config));
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const CODE_BY_STATUS = {
  400: "VALIDATION_ERROR",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
};

// Every rejection is the contract error shape: { status, code, message, fields? }.
export function toApiError(error) {
  const data = error?.response?.data;
  if (data && typeof data === "object" && data.code) {
    const out = {
      status: data.status ?? error.response.status,
      code: data.code,
      message: data.message || "Something went wrong. Please try again.",
    };
    if (data.fields && typeof data.fields === "object") out.fields = data.fields;
    return out;
  }
  if (error?.response) {
    const status = error.response.status;
    return {
      status,
      code: CODE_BY_STATUS[status] || "SERVER_ERROR",
      message: "Something went wrong. Please try again.",
    };
  }
  // No response at all: the server could not be reached. Status 0 marks it as client-side.
  return {
    status: 0,
    code: "SERVER_ERROR",
    message: "Cannot reach the server. Check your connection and try again.",
  };
}

// AuthContext registers a function here so an expired or invalid session logs the user out.
let unauthorizedHandler = null;
export function onUnauthorized(fn) {
  unauthorizedHandler = fn;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error);
    const url = error?.config?.url || "";
    const isCredentialCall = url.startsWith("/auth/login") || url.startsWith("/auth/register");
    // A wrong password is a 401 too, so login and register are excluded. Guests (no token) are excluded as well.
    if (apiError.status === 401 && getToken() && !isCredentialCall && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(apiError);
  }
);

// Drop empty filter values so "?q=&city=" is never sent.
export function clean(params = {}) {
  const out = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") out[k] = v;
  });
  return out;
}

export default api;
