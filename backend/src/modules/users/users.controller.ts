import type { Request, Response } from "express";
import { usersService } from "./users.service.js";

export const usersController = {
  async getMe(req: Request, res: Response) {
    const user = await usersService.getProfile(req.userId);

    res.json(user);
  },
};