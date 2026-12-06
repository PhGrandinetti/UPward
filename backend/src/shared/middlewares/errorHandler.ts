import type { ErrorRequestHandler } from "express";
import { AppError } from "../errors/AppError.js";

/**
 * Middleware central de tratamento de erros. Deve ser o último `app.use`.
 *
 * Como a exceção chega aqui: qualquer erro lançado em rotas, controllers e
 * services (inclusive em funções async, no Express 5) é encaminhado para cá.
 *
 * Como é tratada:
 * - AppError: erro esperado de regra de negócio, respondido com a mensagem e o
 *   status que ele carrega.
 * - Qualquer outro erro: falha inesperada. O detalhe vai só para o log do
 *   servidor, e o cliente recebe um 500 genérico, sem expor informações internas.
 *
 * O parâmetro `_next` não é usado, mas precisa existir: é pelos 4 parâmetros que
 * o Express reconhece um middleware de erro.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Erro interno do servidor" });
};
