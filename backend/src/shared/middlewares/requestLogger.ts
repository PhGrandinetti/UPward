import type { RequestHandler } from "express";

// Registra cada requisição no console: "MÉTODO: /caminho status (tempo)".
// Não loga corpo nem cabeçalhos, pois contêm senhas e tokens.
export const requestLogger: RequestHandler = (req, res, next) => {
  const start = Date.now();

  // O status só é conhecido quando a resposta termina.
  res.on("finish", () => {
    console.log(`${req.method}: ${req.path} ${res.statusCode} (${Date.now() - start}ms)`);
  });

  next();
};