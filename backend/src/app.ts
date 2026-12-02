import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.js";
import { AppError } from "./shared/errors/AppError.js";
import { errorHandler } from "./shared/middlewares/errorHandler.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";
import { requestLogger } from "./shared/middlewares/requestLogger.js";
import { tasksRoutes } from "./modules/tasks/tasks.routes.js";

const app = express();

app.use(cors());
app.use(requestLogger);
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/tasks", tasksRoutes);

app.get("/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(500).json({ status: "error", database: "unreachable" });
  }
});

app.use((_req, _res, next) => {
  next(new AppError("Rota não encontrada", 404));
});

app.use(errorHandler);

export default app;