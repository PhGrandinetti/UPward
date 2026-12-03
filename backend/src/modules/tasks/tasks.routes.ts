import { Router } from "express";
import { authenticate } from "../../shared/middlewares/authenticate.js";
import { validate } from "../../shared/middlewares/validate.js";
import { tasksController } from "./tasks.controller.js";
import {createTaskValidator, taskIdValidator, updateTaskValidator, } from "./tasks.validators.js";


export const tasksRoutes = Router();

// Todas as rotas de tarefas exigem login.
tasksRoutes.use(authenticate);

tasksRoutes.post("/", createTaskValidator, validate, tasksController.create);
tasksRoutes.get("/", tasksController.list);

tasksRoutes.get("/:id", taskIdValidator, validate, tasksController.getById);
tasksRoutes.put("/:id", taskIdValidator, updateTaskValidator, validate, tasksController.update);
tasksRoutes.delete("/:id", taskIdValidator, validate, tasksController.remove);
tasksRoutes.patch("/:id/complete", taskIdValidator, validate, tasksController.complete);
tasksRoutes.patch("/:id/reopen", taskIdValidator, validate, tasksController.reopen);