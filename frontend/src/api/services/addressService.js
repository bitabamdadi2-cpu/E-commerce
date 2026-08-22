import { createCrudService } from "./crudFactory";

const addressService = createCrudService("/addresses");
export default addressService;
