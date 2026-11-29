import "dotenv/config";

function required (name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente não definida: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT || 3333),
  databaseurl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  saltRounds: Number(process.env.BCRYPT_SALT ?? 10),
}as const;