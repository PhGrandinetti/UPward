/**
 * Valores de XP aceitos ao criar uma tarefa (RN06).
 *
 * Estrutura de dados: tupla somente leitura (`as const`).
 * Motivo da escolha: o conjunto é pequeno, fixo e ordenado; a tupla impede
 * alterações em execução e permite derivar o tipo 10 | 20 | 30 | 50 | 100.
 * Papel: lista de valores válidos consultada pela validação da API. O front-end
 * mantém uma cópia em `constants/tasks.ts`, que deve ser igual a esta.
 */
export const ALLOWED_XP = [10, 20, 30, 50, 100] as const;

/**
 * Conversão de XP em Coins (RN09): 1 Coin a cada 5 XP.
 * Como todos os valores de ALLOWED_XP são múltiplos de 5, a conversão é exata.
 */
export const XP_PER_COIN = 5;
