import { Start } from "@mui/icons-material";
import api from "./api";

const authService = {
  signup: (data) => api.post("/api/signup", data),

  login: (data) => api.post("/api/login", data),

  logout: () => api.post("/auth/logout"),

  forgotPassword: (data) => api.post("/api/forgot-password", data),

  resetPassword: (data) => api.post("/api/reset-password", data),

  signupWithGoogle: () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}/auth/google`;
  },

  activateAccount: (token) => api.get(`/api/activate?token=${token}`),

  getTenantById: (tenant_id) => api.get(`/api/tenantbyid/${tenant_id}`),

  overallStatus: () => api.get("/api/app-overall-status"),

  trialStatus: () => api.get("/api/trial-status"),

  StartTrial: (data) => api.post("/api/start-trial", data),
};

export default authService;
