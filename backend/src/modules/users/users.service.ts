import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "./users.repository.js";
import { withProgress } from "./users.progress.js";

export const usersService = {

  async getProfile(userId: string) {
    const user = await usersRepository.findById(userId);

    if (!user) {
      throw new AppError("Sessão inválida", 401);
    }

    return withProgress(user);
  },

  async updateProfile(
    userId: string,
    input: { name: string; nickname: string; email: string },
  ) {
    const current = await usersRepository.findById(userId);

    if (!current) {
      throw new AppError("Sessão inválida", 401);
    }

    const emailOwner = await usersRepository.findByEmail(input.email);
    if (emailOwner && emailOwner.id !== userId) {
      throw new AppError("E-mail já cadastrado", 409);
    }

    const nicknameOwner = await usersRepository.findByNickname(input.nickname);
    if (nicknameOwner && nicknameOwner.id !== userId) {
      throw new AppError("Nickname já está em uso", 409);
    }

    return withProgress(await usersRepository.update(userId, input));
  },

  // Exclui a conta do usuário autenticado.
  async deleteAccount(userId: string) {
    const deletedCount = await usersRepository.deleteById(userId);

    // Se nada foi apagado, o token é válido mas a conta já não existe
    // (por exemplo, foi excluída em outra sessão). Tratamos como sessão inválida.
    if (deletedCount === 0) {
      throw new AppError("Sessão inválida", 401);
    }
  },

};