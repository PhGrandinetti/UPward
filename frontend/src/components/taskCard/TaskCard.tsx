import { Pencil, Trash2 } from "lucide-react";
import type { Task } from "../../types/task";
import { dateOnly, formatDueDate, todayString } from "../../utils/dates";
import styles from "./TaskCard.module.css";

interface TaskCardProps {
  task: Task;
  busy: boolean; // true enquanto uma ação desta tarefa está em andamento
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskCard({ task, busy, onToggle, onEdit, onDelete }: TaskCardProps) {
  const completed = task.status === "COMPLETED";
  const overdue =
    !completed && task.dueDate !== null && dateOnly(task.dueDate) < todayString();

  return (
    <li className={`${styles.card} ${completed ? styles.completed : ""}`}>
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={completed}
        disabled={busy}
        onChange={() => onToggle(task)}
        aria-label={completed ? "Reabrir tarefa" : "Concluir tarefa"}
      />

      <div className={styles.body}>
        <h3 className={styles.title}>{task.title}</h3>
        {task.description && <p className={styles.description}>{task.description}</p>}

        <div className={styles.meta}>
          {task.dueDate && (
            <span className={overdue ? styles.overdue : ""}>
              Vence: {formatDueDate(task.dueDate)}
            </span>
          )}
          <span>+{task.xp} XP</span>

          <div className={styles.actions}>
            {/* O backend recusa editar tarefa concluída: é preciso reabrir antes. */}
            <button
              type="button"
              className={styles.action}
              disabled={completed}
              title={completed ? "Reabra a tarefa para editar" : undefined}
              onClick={() => onEdit(task)}
            >
              <Pencil size={16} /> Editar
            </button>
            <button type="button" className={styles.action} onClick={() => onDelete(task)}>
              <Trash2 size={16} /> Excluir
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}