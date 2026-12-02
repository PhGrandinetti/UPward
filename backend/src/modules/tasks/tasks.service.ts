import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "../users/users.repository.js";
import { tasksRepository } from "./tasks.repository.js";
import type { CreateTaskInput } from "./tasks.types.js";

export const tasksService = {
  async create(userId: string, input: CreateTaskInput) {
    // Token válido de conta já excluída: evita erro de chave estrangeira (500).
    if (!(await usersRepository.findById(userId))) {
      throw new AppError("Sessão inválida", 401);
    }

    return tasksRepository.create({
      title: input.title,
      description: input.description || null, // texto vazio vira null
      // "AAAA-MM-DD" vira meia-noite UTC, e o campo @db.Date guarda só a data.
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      xp: input.xp,
      userId,
    });
  },

  list(userId: string) {
    return tasksRepository.findAllByUserId(userId);
  },
};