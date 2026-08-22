import { createCrudService } from "./crudFactory";

const categoryService = createCrudService("/categories");
export default categoryService;
