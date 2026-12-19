import axios from "axios";
import { getSessionId } from "./utils/session.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api",
  timeout: 60000,
});

// Send this browser's chat id with every request.
api.interceptors.request.use((config) => {
  config.headers["X-Session-Id"] = getSessionId();
  return config;
});

export default api;
