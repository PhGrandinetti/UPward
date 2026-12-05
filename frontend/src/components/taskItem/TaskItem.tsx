import type { Task } from "../../types/task";
import { formatDueDate } from "../../utils/dates";
import styles from "./TaskItem.module.css";

interface TaskItemProps {
  task: Task;
  busy: boolean;
  onToggle: (task: Task) => void;
  showDate?: boolean; // mostra a data de vencimento ao lado do título
  overdue?: boolean; // destaca a data em vermelho
}

// Linha compacta de tarefa: checkbox, título e (opcionalmente) a data.
export function TaskItem({ task, busy, onToggle, showDate = false, overdue = false }: TaskItemProps) {
  const completed = task.status === "COMPLETED";

  return (
    <li className={styles.item}>
      <label className={styles.label}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={completed}
          disabled={busy}
          onChange={() => onToggle(task)}
        />
        <span className={completed ? styles.done : ""}>{task.title}</span>
      </label>

      {showDate && task.dueDate && (
        <span className={overdue ? styles.overdue : styles.date}>
          {formatDueDate(task.dueDate)}
        </span>
      )}
    </li>
  );
}