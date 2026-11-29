import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "./users.repository.js";

export const usersService = {
  async getProfile(userId: string) {
    const user = await usersRepository.findById(userId);

    if (!user) {
      throw new AppError("Sessão inválida", 401);
    }

    return user;
  },
};