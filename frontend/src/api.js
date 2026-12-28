import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";
export const API = axios.create({
  baseURL: `${API_BASE}/api`,
  timeout: 15000,
  withCredentials: true, // Include cookies/session in requests
});
export const STATIC_BASE = API_BASE; // use for image URLs e.g. `${STATIC_BASE}/static/uploads/...`
