/**
 * Erro de regra de negócio, com o código HTTP que deve ser devolvido ao cliente.
 *
 * Como é ativada: services e middlewares lançam
 * `throw new AppError(mensagem, status)` quando uma regra é violada
 * (ex.: e-mail já cadastrado, 409; token inválido, 401).
 *
 * Como é tratada: o Express 5 encaminha o erro ao `errorHandler`, que responde
 * `{ message }` com o `statusCode` informado. Erros que não são AppError são
 * tratados lá como falhas inesperadas (500 genérico).
 */
export class AppError extends Error {
  /**
   * @param message Texto exibido ao usuário.
   * @param statusCode Código HTTP da resposta (400 por padrão).
   */
  constructor(
    message: string,
    public readonly statusCode: number = 400,
  ) {
    super(message);
  }
}
