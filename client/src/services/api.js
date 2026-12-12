import axios from "axios";
import { toast } from "sonner";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: { "X-PhishGuard": "1" },
  timeout: 15000,
});
api.interceptors.response.use(
  (r) => r.data,
  (e) => {
    const message =
      e.response?.data?.message ||
      "Could not reach PhishGuard. Please try again.";
    if (e.response?.status === 401 && e.config.url != "/auth/login") {
      window.dispatchEvent(new Event("expired"));
      if (e.config.url === "/auth/profile")
        return Promise.reject(Error(message));
    }
    toast.error(message);
    return Promise.reject(Error(message));
  },
);
export default api;
