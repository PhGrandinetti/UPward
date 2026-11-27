import { Router } from "express";
import { validate } from "../../shared/middlewares/validate.js";
import { authController } from "./auth.controller.js";
import { registerValidator } from "./auth.validators.js";

export const authRoutes = Router();

authRoutes.post("/register", registerValidator, validate, authController.register);