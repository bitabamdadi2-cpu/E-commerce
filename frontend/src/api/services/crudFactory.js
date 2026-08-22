import axiosClient from "../axiosClient";
import { buildQuery } from "../../utils/queryString";

// Generic CRUD factory matching the vanta-api based REST convention
// used across Brand/Category/Variant/Product/ProductVariant/Slider/DiscountCode modules
export const createCrudService = (basePath) => ({
  getAll: (params) => axiosClient.get(basePath, { params: buildQuery(params) }),
  getOne: (id, params) =>
    axiosClient.get(`${basePath}/${id}`, { params: buildQuery(params) }),
  create: (data) => axiosClient.post(basePath, data),
  update: (id, data) => axiosClient.patch(`${basePath}/${id}`, data),
  remove: (id) => axiosClient.delete(`${basePath}/${id}`),
});
