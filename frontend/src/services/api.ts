const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";
const TOKEN_KEY = "upward_token";

// O JWT fica no localStorage. Limitação conhecida: um script injetado (XSS)
// conseguiria lê-lo. Cookie httpOnly seria mais seguro, mas exige mudar o backend.
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export interface FieldError {
  field: string;
  message: string;
}

// Erro devolvido pela API no formato { message, errors? } do backend.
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

// Função única de acesso à API: anexa o token e padroniza os erros.
export async function api<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  const token = tokenStorage.get();
  const headers: Record<string, string> = {};

  if (body !== undefined){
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