import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { AppError } from "../../shared/errors/AppError.js";
import { usersRepository } from "../users/users.repository.js";
import type { LoginInput, RegisterInput } from "./auth.types.js";
import { env } from "../../config/env.js";
import { withProgress } from "../users/users.progress.js";

const SALT_ROUNDS = env.saltRounds;
const DUMMY_HASH = bcrypt.hashSync("senha descartável", SALT_ROUNDS);

export const authService = {
  async register(input: RegisterInput) {
    
    if (await usersRepository.findByEmail(input.email)) {
      throw new AppError("E-mail já cadastrado", 409);
    }

    if (await usersRepository.findByNickname(input.nickname)) {
      throw new AppError("Nickname já está em uso", 409);
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    return usersRepository.create({
      name: input.name,
      nickname: input.nickname,
      email: input.email,
      passwordHash,
    });
  },

  async login(input: LoginInput) {
    const user = await usersRepository.findByEmail(input.email);

    const passwordMatches = await bcrypt.compare(
      input.password,
      user?.passwordHash ?? DUMMY_HASH,
    );

    if (!user || !passwordMatches) {
      throw new AppError("Credenciais inválidas", 401);
    }

    const token = jwt.sign({}, env.jwtSecret, {
      subject: user.id,
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
      algorithm: "HS256",
    });

    const { passwordHash: _passwordHash, ...publicUser } = user;

    return { token, user: withProgress(publicUser) };
  },

};

