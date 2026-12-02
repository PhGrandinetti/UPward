import type { Request, Response } from "express";
import { usersService } from "./users.service.js";

export const usersController = {

  async getMe(req: Request, res: Response) {
    const user = await usersService.getProfile(req.userId);

    res.json(user);
  },

  async updateMe(req: Request, res: Response) {
    const { name, nickname, email } = req.body;

    const user = await usersService.updateProfile(req.userId, {
      name,
      nickname,
      email,
    });

    res.json(user);
  },

  // DELETE /users/me: exclui a conta de quem está logado.
  // O ID vem do token (req.userId), nunca da URL ou do corpo da requisição.
  async deleteMe(req: Request, res: Response) {
    await usersService.deleteAccount(req.userId);

    // 204 No Content: deu certo, e não há corpo para devolver.
    res.status(204).send();
  },

};