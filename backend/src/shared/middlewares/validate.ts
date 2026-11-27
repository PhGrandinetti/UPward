import type { RequestHandler } from "express";
import { validationResult } from "express-validator";

export const validate: RequestHandler = (req, res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    next();
    return;
  }

  const errors = result.array().map((error) => ({
    field: "path" in error ? error.path : "unknown",
    message: String(error.msg),
  }));

  res.status(400).json({ message: "Dados inválidos", errors });
};