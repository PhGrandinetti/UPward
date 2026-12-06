import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "../users/users.repository.js";
import { tasksRepository } from "./tasks.repository.js";
import type { CreateTaskInput, UpdateTaskInput } from "./tasks.types.js";
import { XP_PER_COIN } from "./tasks.constants.js";

/**
 * Recompensa zerada, devolvida quando a tarefa não paga XP nem Coins.
 * Estrutura de dados: objeto `{ xp, coins }`, no mesmo formato da recompensa real,
 * para o front-end tratar os dois casos do mesmo jeito.
 */
const NO_REWARD = { xp: 0, coins: 0 };

// "AAAA-MM-DD" vira meia-noite UTC; o campo @db.Date guarda só a data.
function parseDueDate(dueDate?: string | null) {
  return dueDate ? new Date(dueDate) : null;
}

/**
 * Busca a tarefa garantindo que pertence ao usuário (RNF02).
 *
 * Como a exceção é ativada: lança AppError 404 se a tarefa não existe ou é de
 * outro usuário. Os dois casos geram a mesma resposta, para não revelar que o
 * ID existe. Como é tratada: o `errorHandler` responde 404.
 */
async function findOwnedTask(userId: string, taskId: string) {
  const task = await tasksRepository.findByIdAndUserId(taskId, userId);

  if (!task) {
    throw new AppError("Tarefa não encontrada", 404);
  }

  return task;
}

/** Regras de negócio das tarefas. Não acessa o Prisma diretamente. */
export const tasksService = {
  async create(userId: string, input: CreateTaskInput) {
    // Token válido de conta já excluída: evita erro de chave estrangeira (500).
    if (!(await usersRepository.findById(userId))) {
      throw new AppError("Sessão inválida", 401);
    }

    return tasksRepository.create({
      title: input.title,
      description: input.description || null, // texto vazio vira null
      dueDate: parseDueDate(input.dueDate),
      xp: input.xp,
      userId,
    });
  },

  list(userId: string) {
    return tasksRepository.findAllByUserId(userId);
  },

  getById(userId: string, taskId: string) {
    return findOwnedTask(userId, taskId);
  },

  /**
   * Edita título, descrição e data. O XP não é alterável (RN07).
   * Lança AppError 404 (tarefa não encontrada) ou 409 (tarefa concluída).
   */
  async update(userId: string, taskId: string, input: UpdateTaskInput) {
    const task = await findOwnedTask(userId, taskId);

    // Tarefa concluída é imutável: o usuário precisa reabri-la antes de editar.
    if (task.status === "COMPLETED") {
      throw new AppError("Reabra a tarefa para poder editá-la", 409);
    }

    // PUT substitui os campos editáveis: descrição e data ausentes são limpas.
    return tasksRepository.update(taskId, {
      title: input.title,
      description: input.description || null,
      dueDate: parseDueDate(input.dueDate),
    });
  },

  async delete(userId: string, taskId: string) {
    await findOwnedTask(userId, taskId);

    // XP e Coins já ganhos ficam no usuário, então a exclusão não os afeta (RN13).
    await tasksRepository.delete(taskId);
  },

  /**
   * Conclui a tarefa e paga a recompensa só na primeira conclusão (RN08).
   * A chamada é idempotente: repeti-la não paga duas vezes.
   *
   * @returns A tarefa atualizada e a recompensa desta chamada (zerada se a tarefa
   * já tinha sido recompensada).
   */
  async complete(userId: string, taskId: string) {
    const task = await findOwnedTask(userId, taskId);

    // Já concluída: nada a fazer.
    if (task.status === "COMPLETED") {
      return { task, reward: NO_REWARD };
    }

    // Reaberta depois de já ter pago: volta a concluída, sem nova recompensa.
    if (task.rewardGranted) {
      const reclosed = await tasksRepository.setStatus(taskId, "COMPLETED");
      return { task: reclosed, reward: NO_REWARD };
    }

    // Primeira conclusão. floor por segurança: os XP permitidos são múltiplos de 5.
    const coins = Math.floor(task.xp / XP_PER_COIN);

    const paid = await tasksRepository.completeWithReward(
      task.id,
      userId,
      task.xp,
      coins,
    );

    // Relê a tarefa: se outra requisição pagou primeiro, o estado já mudou.
    const updated = await findOwnedTask(userId, taskId);

    return { task: updated, reward: paid ? { xp: task.xp, coins } : NO_REWARD };
  },

  // Reabre a tarefa. XP e Coins já ganhos permanecem com o usuário.
  async reopen(userId: string, taskId: string) {
    const task = await findOwnedTask(userId, taskId);

    // Já aberta: nada a fazer.
    if (task.status === "OPEN") {
      return task;
    }

    return tasksRepository.setStatus(taskId, "OPEN");
  },
};
