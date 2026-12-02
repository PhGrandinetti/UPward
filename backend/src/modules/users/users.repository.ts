import { prisma } from "../../config/prisma.js";

export const publicUserSelect = {
  id: true,
  name: true,
  nickname: true,
  email: true,
  totalXp: true,
  coins: true,
  createdAt: true,
} as const;

export const usersRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findByNickname(nickname: string) {
    return prisma.user.findUnique({ where: { nickname } });
  },

  create(data: {
    name: string;
    nickname: string;
    email: string;
    passwordHash: string;
  }) {
    return prisma.user.create({ data, select: publicUserSelect });
  },

  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
  },

  update(id: string, data: { name: string; nickname: string; email: string }) {
    return prisma.user.update({
      where: { id },
      data,
      select: publicUserSelect,
    });
  },

   // Remove o usuário pelo ID e devolve quantos registros foram apagados (0 ou 1).
  async deleteById(id: string) {
    const result = await prisma.user.deleteMany({ where: { id } });
    return result.count;
  },
  
};