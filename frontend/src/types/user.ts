// Perfil do usuário, como devolvido por GET /users/me e por POST /auth/login.
export interface User {
  id: string;
  name: string;
  nickname: string;
  email: string;
  totalXp: number;
  coins: number;
  createdAt: string;
}