import { prisma } from "../../config/prisma.js";

export const tasksRepository = {
  // status e rewardGranted usam os valores padrão do banco (OPEN e false).
  create(data: {
    title: string;
    description: string | null;
    dueDate: Date | null;
    xp: number;
    userId: string;
  }) {
    return prisma.task.create({ data });
  },

  // Tarefas do usuário, das mais recentes para as mais antigas.
  findAllByUserId(userId: string) {
    return prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  },

  // Filtra pelo dono: tarefa de outro usuário é tratada como inexistente.
  findByIdAndUserId(id: string, userId: string) {
    return prisma.task.findFirst({ where: { id, userId } });
  },

  update(
    id: string,
    data: { title: string; description: string | null; dueDate: Date | null },
  ) {
    return prisma.task.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.task.delete({ where: { id } });
  },

  // Conclui a tarefa e credita XP e Coins numa única transação (tudo ou nada).
  completeWithReward(taskId: string, userId: string, xp: number, coins: number) {
    return prisma.$transaction(async (tx) => {
      const claimed = await tx.task.updateMany({
        where: { id: taskId, userId, rewardGranted: false },
        data: { status: "COMPLETED", rewardGranted: true },
      });

      if (claimed.count === 0) return false;

      // increment é calculado no banco (totalXp = totalXp + xp), sem ler antes.
      await tx.user.update({
        where: { id: userId },
        data: { totalXp: { increment: xp }, coins: { increment: coins } },
      });

      return true;
    });
  },

  // Altera só o status. rewardGranted nunca é tocado aqui: é ele que impede
  // a recompensa de ser paga de novo depois de reabrir (RN08).
  setStatus(id: string, status: "OPEN" | "COMPLETED") {
    return prisma.task.update({ where: { id }, data: { status } });
  },

};