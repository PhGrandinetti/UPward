import { body } from "express-validator";

import { nameField, nicknameField, emailField } from "../../shared/validators/userFields.js";

export const registerValidator = [
  nameField,
  nicknameField,
  emailField,
  body("password")
    .isString().withMessage("Senha é obrigatória").bail()
    .isLength({ min: 8, max: 72 })
    .withMessage("Senha deve ter entre 8 e 72 caracteres"),
];

export const loginValidator = [
  body("email")
    .isString().withMessage("E-mail é obrigatório").bail()
    .trim()
    .toLowerCase()
    .isEmail().withMessage("Credenciais inválidas"),

  body("password")
    .isString().withMessage("Senha é obrigatória").bail()
    .isLength({ min: 1, max: 72 })
    .withMessage("Credenciais inválidas"),
];