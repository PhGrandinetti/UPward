import "dotenv/config";

/**
 * Lê uma variável de ambiente obrigatória.
 *
 * Como é ativada: a leitura ocorre quando este módulo é importado, ou seja, na
 * inicialização do servidor.
 *
 * Como é tratada: se a variável não existe, lança um Error e o processo é
 * encerrado antes de aceitar requisições (falha antecipada), com o nome da
 * variável na mensagem. Não passa pelo `errorHandler`, porque acontece antes de
 * o servidor existir.
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente não definida: ${name}`);
  }
  return value;
}

/**
 * Configuração da aplicação.
 *
 * Estrutura de dados: objeto somente leitura (`as const`).
 * Motivo da escolha: concentra todas as leituras de `process.env` em um único
 * ponto, já validadas e tipadas, e impede alterações em execução.
 * Papel: o restante do código importa `env` em vez de ler `process.env`.
 *
 * Variáveis opcionais e seus padrões: PORT (3333), JWT_EXPIRES_IN ("1d") e
 * BCRYPT_SALT (10, custo do hash de senhas).
 */
export const env = {
  port: Number(process.env.PORT || 3333),
  databaseurl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  saltRounds: Number(process.env.BCRYPT_SALT ?? 10),
} as const;
