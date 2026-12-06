import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../errors/AppError.js";

/**
 * Exige um token JWT válido no cabeçalho `Authorization: Bearer <token>` e
 * disponibiliza o identificador do usuário em `req.userId`.
 *
 * Como a exceção é ativada: lança AppError 401 quando o cabeçalho não existe,
 * está fora do formato "Bearer <token>" ou o token não passa na verificação
 * (assinatura incorreta, adulterado ou expirado).
 *
 * Como é tratada: o Express 5 encaminha o erro ao `errorHandler`, que responde
 * 401 no formato padrão. A rota protegida não chega a ser executada.
 *
 * Detalhes: o algoritmo aceito é fixado (HS256), para que o token não escolha
 * como será verificado. O `next()` fica fora do `try`, para que erros das rotas
 * seguintes não sejam confundidos com falha de token.
 */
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

    // Um token sem o campo "sub" (id do usuário) não identifica ninguém.
    if (typeof payload === "string" || !payload.sub) {
      throw new Error("Payload inválido");
    }

    userId = payload.sub;
  } catch {
    // Qualquer falha de verificação vira o mesmo 401, sem detalhar o motivo.
    throw new AppError("Token inválido ou expirado", 401);
  }

  req.userId = userId;
  next();
};
