import axiosClient from "../axiosClient";

// GET /api/cart
export const getCart = () => axiosClient.get("/cart");

// POST /api/cart/add { productId, productVariantId }
export const addToCart = (productId, productVariantId) =>
  axiosClient.post("/cart/add", { productId, productVariantId });

// POST /api/cart/remove { productVariantId }  (decrements by 1)
export const removeFromCart = (productVariantId) =>
  axiosClient.post("/cart/remove", { productVariantId });
