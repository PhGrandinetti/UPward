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

};