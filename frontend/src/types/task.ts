export type TaskStatus = "OPEN" | "COMPLETED";

// Tarefa como devolvida pela API. As datas chegam como texto ISO.
export interface Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null; // "AAAA-MM-DDT00:00:00.000Z" ou null (sem data)
  xp: number;
  status: TaskStatus;
  rewardGranted: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

// Resposta de PATCH /tasks/:id/complete: a tarefa e a recompensa desta chamada.
export interface CompleteResponse {
  task: Task;
  reward: { xp: number; coins: number };
}