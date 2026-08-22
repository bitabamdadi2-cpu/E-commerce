import axiosClient from "../axiosClient";

// POST /api/auth  -> checks if phone exists / has password, sends OTP if needed
export const checkPhone = (phoneNumber) =>
  axiosClient.post("/auth", { phoneNumber });

// POST /api/auth/login-password
export const loginWithPassword = (phoneNumber, password) =>
  axiosClient.post("/auth/login-password", { phoneNumber, password });

// POST /api/auth/login-otp
export const loginWithOtp = (phoneNumber, code) =>
  axiosClient.post("/auth/login-otp", { phoneNumber, code });

// POST /api/auth/resend-code
export const resendCode = (phoneNumber) =>
  axiosClient.post("/auth/resend-code", { phoneNumber });

// POST /api/auth/forget-password
export const forgetPassword = (phoneNumber, code, newPassword) =>
  axiosClient.post("/auth/forget-password", { phoneNumber, code, newPassword });
