import { Router } from "express";
import { validate } from "../../shared/middlewares/validate.js";
import { authController } from "./auth.controller.js";
import { loginValidator,registerValidator } from "./auth.validators.js";

export const authRoutes = Router();

authRoutes.post("/register", registerValidator, validate, authController.register);
authRoutes.post("/login", loginValidator, validate, authController.login);