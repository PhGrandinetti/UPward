import { body } from "express-validator";

export const nameField = body("name")
  .isString().withMessage("Nome é obrigatório").bail()
  .trim()
  .notEmpty().withMessage("Nome é obrigatório").bail()
  .isLength({ max: 100 }).withMessage("Nome deve ter no máximo 100 caracteres");

export const nicknameField = body("nickname")
  .isString().withMessage("Nickname é obrigatório").bail()
  .trim()
  .isLength({ min: 3, max: 20 })
  .withMessage("Nickname deve ter entre 3 e 20 caracteres").bail()
  .matches(/^[a-zA-Z0-9_]+$/)
  .withMessage("Nickname só pode conter letras, números e _");

export const emailField = body("email")
  .isString().withMessage("E-mail é obrigatório").bail()
  .trim()
  .toLowerCase()
  .isEmail().withMessage("E-mail inválido");