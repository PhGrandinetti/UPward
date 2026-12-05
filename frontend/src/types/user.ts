// Perfil do usuário, como devolvido por GET /users/me e por POST /auth/login.
export interface User {
  id: string;
  name: string;
  nickname: string;
  email: string;
  totalXp: number;
  coins: number;
  createdAt: string;
  progress: UserProgress;
}

// Progresso calculado pelo backend a partir do XP total (RN10).
export interface UserProgress {
  level: number;
  xpInLevel: number; // XP já acumulado dentro do nível atual
  xpForNextLevel: number; // XP que o nível atual exige para subir
  progressPercent: number; // 0 a 99, pronto para a barra de progresso
}