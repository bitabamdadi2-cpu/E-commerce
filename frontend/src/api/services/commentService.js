import axiosClient from "../axiosClient";
import { buildQuery } from "../../utils/queryString";

// GET /api/comments (admin - all comments)
export const getAllComments = (params) =>
  axiosClient.get("/comments", { params: buildQuery(params) });

// GET /api/comments/:productId (comments of a product; public sees only published)
export const getProductComments = (productId, params) =>
  axiosClient.get(`/comments/${productId}`, { params: buildQuery(params) });

// POST /api/comments { productId, content, rate? }
export const createComment = (data) => axiosClient.post("/comments", data);

// POST /api/comments/reply { replyTo, productId?, content } (admin)
export const replyComment = (data) => axiosClient.post("/comments/reply", data);

// PATCH /api/comments/:id -> toggles isPublished (admin)
export const togglePublishComment = (id) => axiosClient.patch(`/comments/${id}`);

// DELETE /api/comments/:id (admin)
export const deleteComment = (id) => axiosClient.delete(`/comments/${id}`);
