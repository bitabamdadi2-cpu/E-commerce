import axiosClient from "../axiosClient";

// GET /api/search?q=...
export const search = (q) => axiosClient.get("/search", { params: { q } });
