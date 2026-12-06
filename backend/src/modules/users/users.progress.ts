/**
 * Regra de progressão de níveis (RN10): cada nível exige 15% mais XP que o
 * anterior. Para ajustar o ritmo do jogo, basta mudar estas duas constantes.
 */
const BASE_LEVEL_XP = 100;
const LEVEL_GROWTH = 1.15;

/**
 * XP necessário para sair do nível informado e chegar ao próximo.
 * Fórmula: arredondar(100 × 1,15^(nível − 1)).
 *
 * Usa Math.round porque, em ponto flutuante, 100 × 1,15 resulta em
 * 114,99999999999999, e arredondar para baixo daria 114 em vez de 115.
 */
export function xpRequiredForLevel(level: number): number {
  return Math.round(BASE_LEVEL_XP * LEVEL_GROWTH ** (level - 1));
}

/**
 * Calcula o nível e o progresso a partir do XP total acumulado.
 *
 * Estrutura de dados: objeto com `level`, `xpInLevel`, `xpForNextLevel` e
 * `progressPercent`. Motivo da escolha: o nível é derivado do XP total e não
 * armazenado, então, se a fórmula mudar, não há dados a migrar. Papel: entrega
 * ao front-end tudo o que as barras de progresso precisam, já calculado.
 *
 * Algoritmo: parte do nível 1 e, enquanto o XP restante cobrir o custo do nível
 * atual, desconta esse custo e sobe um nível. O que sobra é o XP dentro do nível.
 *
 * @param totalXp XP total acumulado pelo usuário.
 */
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
    // Multiplica antes de dividir para evitar erro de ponto flutuante
    // (0,29 × 100 dá 28,999...). Resultado de 0 a 99, pois xpInLevel < xpForNextLevel.
    progressPercent: Math.floor((xpInLevel * 100) / xpForNextLevel),
  };
}

/**
 * Acrescenta o campo `progress` a um usuário que tenha `totalXp`.
 * Usada nas respostas de login, de GET /users/me e da edição de perfil.
 */
export function withProgress<T extends { totalXp: number }>(user: T) {
  return { ...user, progress: calculateProgress(user.totalXp) };
}
