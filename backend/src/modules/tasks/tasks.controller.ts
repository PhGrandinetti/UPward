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

  async getById(req: Request, res: Response) {
    const task = await tasksService.getById(req.userId, String(req.params.id));

    res.json(task);
  },

  async update(req: Request, res: Response) {
    // Só os campos editáveis: xp, status e rewardGranted são ignorados.
    const { title, description, dueDate } = req.body;

    const task = await tasksService.update(req.userId, String(req.params.id), {
      title,
      description,
      dueDate,
    });

    res.json(task);
  },

  async remove(req: Request, res: Response) {
    await tasksService.delete(req.userId, String(req.params.id));

    res.json({ message: "Tarefa excluída com sucesso" });
  },

  // PATCH /tasks/:id/complete: conclui a tarefa e devolve a recompensa obtida.
  async complete(req: Request, res: Response) {
    const taskId = String(req.params.id);

    const result = await tasksService.complete(req.userId, taskId);

    res.json(result);
  },

// PATCH /tasks/:id/reopen: volta a tarefa para pendente, sem devolver XP.
  async reopen(req: Request, res: Response) {
    const taskId = String(req.params.id);

    const task = await tasksService.reopen(req.userId, taskId);

    res.json(task);
  },

};