import { Router } from "express";
import { syscallRouter } from "./syscall.routes.js";
import { oauthRouter } from "./oauth.routes.js";

export const routes = Router();
routes.use("/syscall", syscallRouter);
routes.use("/oauth", oauthRouter);
