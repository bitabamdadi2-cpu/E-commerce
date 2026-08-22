import { createCrudService } from "./crudFactory";

const brandService = createCrudService("/brands");
export default brandService;
