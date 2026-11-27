import type { Request, Response } from "express";
import { authService } from "./auth.service.js";

export const authController = {
  async register(req: Request, res: Response) {
    const { name, nickname, email, password } = req.body;

    const user = await authService.register({ name, nickname, email, password });

    res.status(201).json(user);
  },
};