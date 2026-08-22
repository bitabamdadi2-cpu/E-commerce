import axiosClient from "../axiosClient";
import { createCrudService } from "./crudFactory";

const base = createCrudService("/discount-code");

const discountCodeService = {
  ...base,
  checkCode: (code) => axiosClient.post("/discount-code/check-code", { code }),
};

export default discountCodeService;
