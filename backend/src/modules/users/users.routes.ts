import { Router } from "express";
import { authenticate } from "../../shared/middlewares/authenticate.js";
import { usersController } from "./users.controller.js";
import { validate } from "../../shared/middlewares/validate.js";
import { updateProfileValidator } from "./users.validators.js";

export const usersRoutes = Router();

usersRoutes.use(authenticate);

usersRoutes.get("/me", usersController.getMe);

usersRoutes.put("/me", updateProfileValidator, validate, usersController.updateMe);

// Excluir a própria conta (já protegida pelo authenticate do router).
usersRoutes.delete("/me", usersController.deleteMe);