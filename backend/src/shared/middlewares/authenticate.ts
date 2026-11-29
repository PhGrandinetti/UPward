import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    throw new AppError("Token não informado", 401);
  }

  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new AppError("Token mal formatado", 401);
  }

  let userId: string;

  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });

    if (typeof payload === "string" || !payload.sub) {
      throw new Error("Payload inválido");
    }

    userId = payload.sub;
  } catch {
    throw new AppError("Token inválido ou expirado", 401);
  }

  req.userId = userId;
  next();
};