import { prisma } from "../../config/prisma.js";

/**
 * Campos do usuário que podem sair da API.
 *
 * Estrutura de dados: objeto somente leitura (`as const`) no formato `select`
 * do Prisma. Motivo da escolha: define em um único lugar quais colunas são
 * públicas, e o `passwordHash` fica de fora, então o hash nem sai do banco
 * quando este `select` é usado. Papel: reaproveitado por todas as consultas
 * cujo resultado é devolvido ao cliente.
 */
export const publicUserSelect = {
  id: true,
  name: true,
  nickname: true,
  email: true,
  totalXp: true,
  coins: true,
  createdAt: true,
} as const;

/** Acesso à tabela `User`. Só conversa com o banco: as regras ficam no service. */
export const usersRepository = {
  // Devolve o usuário completo, com o hash, porque o login precisa compará-lo.
  // Esse resultado nunca deve ser enviado ao cliente.
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  // Também devolve o registro completo, usado só para checar unicidade.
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

  // Retorna quantos registros removeu (0 ou 1). deleteMany evita exceção
  // quando o ID não existe, e o service decide o que fazer com o 0.
  // As tarefas do usuário somem via ON DELETE CASCADE.
  async deleteById(id: string) {
    const result = await prisma.user.deleteMany({ where: { id } });
    return result.count;
  },
};
