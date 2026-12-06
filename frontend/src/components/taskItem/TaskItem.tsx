import type { Task } from "../../types/task";
import { formatDueDate } from "../../utils/dates";
import styles from "./TaskItem.module.css";

interface TaskItemProps {
  task: Task;
  busy: boolean;
  onToggle: (task: Task) => void;
  showDate?: boolean; // mostra a data de vencimento ao lado do título
  overdue?: boolean; // destaca a data em vermelho
  showDescription?: boolean; // mostra a descrição abaixo do título
}

// Linha compacta de tarefa: checkbox, título e, opcionalmente, data e descrição.
export function TaskItem({
  task,
  busy,
  onToggle,
  showDate = false,
  overdue = false,
  showDescription = false,
}: TaskItemProps) {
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

      {/* Fora do label: clicar na descrição não marca a tarefa por engano. */}
      {showDescription && task.description && (
        <p
          className={`${styles.description} ${completed ? styles.done : ""}`}
          title={task.description}
        >
          {task.description}
        </p>
      )}
    </li>
  );
}
