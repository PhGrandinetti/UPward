import { emailField, nameField, nicknameField } from "../../shared/validators/userFields.js";

export const updateProfileValidator = [nameField, nicknameField, emailField];