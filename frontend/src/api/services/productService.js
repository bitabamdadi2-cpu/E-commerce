import axiosClient from "../axiosClient";
import { createCrudService } from "./crudFactory";

const base = createCrudService("/products");

const productService = {
  ...base,
  toggleFavorite: (id) => axiosClient.post(`/products/fav/${id}`),
};

export default productService;
