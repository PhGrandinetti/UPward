export interface CreateTaskInput {
  title: string;
  description?: string | null;
  dueDate?: string | null; // "AAAA-MM-DD". Ausente ou null = "Sem data"
  xp: number;
}

// Campos editáveis. O XP fica de fora: é imutável depois da criação (HU03).
export type UpdateTaskInput = Omit<CreateTaskInput, "xp">;