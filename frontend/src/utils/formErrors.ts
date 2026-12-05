import type { ApiError } from "../services/api";

// Converte o errors[] da API em { campo: mensagem }, mantendo a 1ª mensagem de cada campo.
export function getFieldErrors(error: ApiError): Record<string, string> {
  const map: Record<string, string> = {};

  for (const item of error.fieldErrors) {
    if (!(item.field in map)) map[item.field] = item.message;
  }

  return map;
}