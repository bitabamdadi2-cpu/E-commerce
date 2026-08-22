import axiosClient from "../axiosClient";
import { buildQuery } from "../../utils/queryString";

// NOTE: requires the Order router patch (see backend-patch/Order.js) to be
// wired into the backend's app.js as `app.use('/api/orders', orderRouter)`.

// GET /api/orders  (own orders, or all orders for admin/superAdmin)
export const getAllOrders = (params) =>
  axiosClient.get("/orders", { params: buildQuery(params) });

// GET /api/orders/:id
export const getOrder = (id) => axiosClient.get(`/orders/${id}`);

// PATCH /api/orders/:id (admin - e.g. update status)
export const updateOrder = (id, data) => axiosClient.patch(`/orders/${id}`, data);

// POST /api/orders/payment { code?, addressId } -> { bankGateway } to redirect to
export const requestPayment = (addressId, code) =>
  axiosClient.post("/orders/payment", { addressId, code });
