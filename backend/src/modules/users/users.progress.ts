// Regra de progressão (RN10): cada nível exige 15% mais XP que o anterior.
// Para ajustar o ritmo do jogo, basta mudar estas duas constantes.
const BASE_LEVEL_XP = 100;
const LEVEL_GROWTH = 1.15;

// XP necessário para sair do nível informado e chegar ao próximo.
export function xpRequiredForLevel(level: number): number {
  return Math.round(BASE_LEVEL_XP * LEVEL_GROWTH ** (level - 1));
}

// O nível é derivado do XP total, e não armazenado: se a fórmula mudar,
// não há dados a migrar.
export function calculateProgress(totalXp: number) {
  let level = 1;
  let xpInLevel = totalXp;
  let xpForNextLevel = xpRequiredForLevel(level);

  // Desconta o custo de cada nível enquanto o XP restante cobrir o próximo.
  while (xpInLevel >= xpForNextLevel) {
    xpInLevel -= xpForNextLevel;
    level += 1;
    xpForNextLevel = xpRequiredForLevel(level);
  }

  return {
    level,
    xpInLevel, // XP já acumulado dentro do nível atual
    xpForNextLevel, // XP total que o nível atual exige
    progressPercent: Math.round((xpInLevel / xpForNextLevel) * 100),
  };
}

// Acrescenta o progresso a um usuário que tenha totalXp.
export function withProgress<T extends { totalXp: number }>(user: T) {
  return { ...user, progress: calculateProgress(user.totalXp) };
}
