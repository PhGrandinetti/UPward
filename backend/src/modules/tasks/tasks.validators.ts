import { body } from "express-validator";
import { ALLOWED_XP } from "./tasks.constants.js";

export const createTaskValidator = [
  body("title")
    .isString().withMessage("Título é obrigatório").bail()
    .trim()
    .notEmpty().withMessage("Título é obrigatório").bail()
    .isLength({ max: 100 }).withMessage("Título deve ter no máximo 100 caracteres"),

  // Opcional: aceita ausente ou null.
  body("description")
    .optional({ values: "null" })
    .isString().withMessage("Descrição deve ser um texto").bail()
    .trim()
    .isLength({ max: 500 }).withMessage("Descrição deve ter no máximo 500 caracteres"),

  // Data sem horário. O strict rejeita datas inexistentes, como 2026-02-31.
  body("dueDate")
    .optional({ values: "null" })
    .isString().withMessage("Data inválida").bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/).withMessage("Data deve estar no formato AAAA-MM-DD").bail()
    .isISO8601({ strict: true }).withMessage("Data inválida"),

  // custom() recebe o valor original: "10" (texto) é recusado.
  body("xp")
    .custom((value) => ALLOWED_XP.includes(value))
    .withMessage(`XP deve ser um destes valores: ${ALLOWED_XP.join(", ")}`),
];