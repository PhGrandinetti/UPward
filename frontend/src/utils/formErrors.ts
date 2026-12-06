import type { ApiError } from "../services/api";

/**
 * Converte a lista `errors` da API em um mapa `{ campo: mensagem }`.
 *
 * Estrutura de dados: objeto usado como dicionário (`Record<string, string>`).
 * Motivo da escolha: o formulário precisa achar a mensagem de um campo pelo nome,
 * e o acesso direto (`errors.email`) é mais simples que percorrer uma lista a
 * cada campo. Papel: alimentar a mensagem exibida junto a cada input.
 *
 * Se um campo tiver mais de um erro, mantém só o primeiro, para não poluir a tela.
 *
 * @param error Erro da API, tratado no `catch` das telas.
 */
export function getFieldErrors(error: ApiError): Record<string, string> {
  const map: Record<string, string> = {};

  for (const item of error.fieldErrors) {
    if (!(item.field in map)) map[item.field] = item.message;
  }

  return map;
}
