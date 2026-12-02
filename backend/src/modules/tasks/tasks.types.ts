export interface CreateTaskInput {
  title: string;
  description?: string | null;
  dueDate?: string | null; // "AAAA-MM-DD". Ausente ou null = "Sem data"
  xp: number;
}