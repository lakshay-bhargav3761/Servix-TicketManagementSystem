import api from "./axios";

export const login = (data) =>
  api.post("/auth/login", data);

export const register = (data) =>
  api.post("/auth/register", data);

export const updateProfile = (data) =>
  api.put("/auth/update-profile", data);

// ✅ Change Password
export const changePassword = (data) =>
  api.put("/auth/change-password", data);
export const sendOTP = (data) =>
  api.post("/auth/send-otp", data);

export const verifyOTP = (data) =>
  api.post("/auth/verify-otp", data);

export const resetPassword = (data) =>
  api.post("/auth/reset-password", data);