import { createCrudService } from "./crudFactory";

const productVariantService = createCrudService("/product-variants");
export default productVariantService;
