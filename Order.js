import { Router } from "express";
import isLogin from "../../Middlewares/isLogin.js";
import isAdmin from "../../Middlewares/isAdmin.js";
import { getAll, getOne, update, payment, bankCallBack } from "./OrderCn.js";

const orderRouter = Router();

// Zarinpal redirects the user's browser here after payment (no auth header available)
orderRouter.get("/zarinpal/callback", bankCallBack);

// Create an order from the current cart and get a bank gateway redirect url
orderRouter.post("/payment", isLogin, payment);

orderRouter.route("/").get(isLogin, getAll);

orderRouter
  .route("/:id")
  .get(isLogin, getOne)
  .patch(isLogin, isAdmin, update);

export default orderRouter;
