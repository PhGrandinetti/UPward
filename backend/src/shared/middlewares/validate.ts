import type { RequestHandler } from "express";
import { validationResult } from "express-validator";

/**
 * Interrompe a requisição quando a validação encontrou erros.
 *
 * Como é ativada: roda depois dos validators da rota (ex.: `registerValidator`),
 * que apenas registram os erros, sem responder.
 *
 * Como é tratada: sem erros, passa o controle adiante. Com erros, responde 400 com
 * `{ message, errors }`, e o controller não chega a ser executado.
 *
 * Estrutura de dados: `errors` é uma lista de objetos `{ field, message }`.
 * Motivo da escolha: um mesmo campo pode ter mais de um erro, e a lista preserva
 * a ordem. Papel: o front-end a converte em uma mensagem por campo para exibi-la
 * junto ao input correspondente.
 */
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
