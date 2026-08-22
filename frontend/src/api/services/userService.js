import axiosClient from "../axiosClient";
import { buildQuery } from "../../utils/queryString";

// GET /api/users (admin only)
export const getAllUsers = (params) =>
  axiosClient.get("/users", { params: buildQuery(params) });

// GET /api/users/:id
export const getUser = (id, params) =>
  axiosClient.get(`/users/${id}`, { params: buildQuery(params) });

// PATCH /api/users/:id  { fullName, isActive, role }
export const updateUser = (id, data) => axiosClient.patch(`/users/${id}`, data);

// PATCH /api/users/change-password { oldPassword?, newPassword }
export const changePassword = (data) =>
  axiosClient.patch("/users/change-password", data);
