const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";
const TOKEN_KEY = "upward_token";

/**
 * Acesso ao token JWT guardado no navegador.
 *
 * Estrutura de dados: objeto com três funções (`get`, `set` e `clear`).
 * Motivo da escolha: isola o uso do `localStorage` e o nome da chave em um só
 * lugar, para que o restante do código não dependa de onde o token é guardado.
 * Papel: ler o token para as requisições, gravá-lo no login e removê-lo no logout.
 *
 * Limitação conhecida: o JWT fica no localStorage, e um script injetado (XSS)
 * conseguiria lê-lo. Cookie httpOnly seria mais seguro, mas exige mudar o backend.
 */
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/**
 * Erro de validação de um campo, no formato devolvido pelo backend.
 *
 * Estrutura de dados: interface com `field` (nome do campo) e `message`.
 * Papel: permite exibir cada mensagem junto ao input correspondente.
 */
export interface FieldError {
  field: string;
  message: string;
}

/**
 * Erro devolvido pela API, no formato `{ message, errors? }` do backend.
 *
 * Como é ativada: a função `api()` lança um ApiError quando a resposta não é de
 * sucesso, ou com status 0 quando não há conexão com o servidor.
 *
 * Como é tratada: as telas a capturam com `catch` e `instanceof ApiError`,
 * exibindo `fieldErrors` junto aos campos e `message` no formulário. Para 401
 * com token salvo, a sessão já foi limpa dentro de `api()`.
 */
export class ApiError extends Error {
  status: number;
  fieldErrors: FieldError[];

  constructor(message: string, status: number, fieldErrors: FieldError[] = []) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

/**
 * Função única de acesso à API: monta a URL, anexa o token, converte o corpo
 * para JSON e padroniza os erros.
 *
 * @param path Caminho da rota (ex.: "/tasks").
 * @param options Método HTTP (GET por padrão) e corpo da requisição.
 * @returns O corpo da resposta, já convertido de JSON.
 * @throws {ApiError} Se não houver conexão ou a resposta não for de sucesso.
 *
 * Quando o servidor responde 401 com um token salvo, o token é removido e o
 * evento `auth:expired` é disparado, para o AuthProvider encerrar a sessão.
 */
export async function api<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  const token = tokenStorage.get();
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Não foi possível conectar ao servidor", 0);
  }

  // Respostas sem corpo JSON (ou inválido) viram null, em vez de quebrar aqui.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token expirado ou inválido: limpa a sessão e avisa o AuthProvider.
    if (response.status === 401 && token) {
      tokenStorage.clear();
      window.dispatchEvent(new Event("auth:expired"));
    }

    throw new ApiError(
      data?.message ?? "Erro inesperado",
      response.status,
      data?.errors ?? [],
    );
  }

  return data as T;
}
