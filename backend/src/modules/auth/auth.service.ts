import bcrypt from "bcrypt";
import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "../users/users.repository.js";
import type { RegisterInput } from "./auth.types.js";
import { env } from "../../config/env.js";

const SALT_ROUNDS = env.saltRounds;

export const authService = {
  async register(input: RegisterInput) {
    
    if (await usersRepository.findByEmail(input.email)) {
      throw new AppError("E-mail já cadastrado", 409);
    }

    if (await usersRepository.findByNickname(input.nickname)) {
      throw new AppError("Nickname já está em uso", 409);
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    return usersRepository.create({
      name: input.name,
      nickname: input.nickname,
      email: input.email,
      passwordHash,
    });
  },
};