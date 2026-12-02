import type { Request, Response } from "express";
import { tasksService } from "./tasks.service.js";

export const tasksController = {
  async create(req: Request, res: Response) {
    // Só os campos permitidos: status e rewardGranted nunca vêm do cliente.
    const { title, description, dueDate, xp } = req.body;

    const task = await tasksService.create(req.userId, {
      title,
      description,
      dueDate,
      xp,
    });

    res.status(201).json(task);
  },

  async list(req: Request, res: Response) {
    const tasks = await tasksService.list(req.userId);

    res.json(tasks);
  },
};