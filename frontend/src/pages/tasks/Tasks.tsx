import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { TaskCard } from "../../components/taskCard/TaskCard.tsx";
import { TaskFormModal } from "../../components/taskFormModal/TaskFormModal.tsx";
import { useAuth } from "../../hooks/useAuth";
import { api, ApiError } from "../../services/api";
import type { CompleteResponse, Task } from "../../types/task";
import { dateOnly } from "../../utils/dates";
import styles from "./Tasks.module.css";

export function Tasks() {
  const { refreshUser } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rewardMessage, setRewardMessage] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  // null = modal fechado; { task: null } = criando; { task } = editando.
  const [modal, setModal] = useState<{ task: Task | null } | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      setTasks(await api<Task[]>("/tasks"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  function replaceTask(updated: Task) {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  // Marcar conclui (e paga a recompensa na primeira vez); desmarcar reabre.
  async function handleToggle(task: Task) {
    setBusyId(task.id);
    setError("");
    setRewardMessage("");

    try {
      if (task.status === "OPEN") {
        const result = await api<CompleteResponse>(
          `/tasks/${task.id}/complete`,
          {
            method: "PATCH",
          },
        );
        replaceTask(result.task);

        // reward zerado = tarefa já recompensada antes (RN08): não há o que comemorar.
        if (result.reward.xp > 0) {
          setRewardMessage(
            `+${result.reward.xp} XP e +${result.reward.coins} Coins!`,
          );
        }

        await refreshUser(); // mantém XP e Coins do usuário atualizados
      } else {
        replaceTask(
          await api<Task>(`/tasks/${task.id}/reopen`, { method: "PATCH" }),
        );
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro inesperado");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(task: Task) {
    const note =
      task.status === "COMPLETED"
        ? " O XP e os Coins já ganhos serão mantidos."
        : "";

    if (!window.confirm(`Excluir a tarefa "${task.title}"?${note}`)) return;

    setError("");
    setRewardMessage("");

    try {
      await api(`/tasks/${task.id}`, { method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro inesperado");
    }
  }

  // Criou ou editou: troca a tarefa na lista (ou a acrescenta) e fecha o modal.
  function handleSaved(saved: Task) {
    setTasks((prev) =>
      prev.some((t) => t.id === saved.id)
        ? prev.map((t) => (t.id === saved.id ? saved : t))
        : [...prev, saved],
    );
    setModal(null);
  }

  // Abertas antes das concluídas; dentro de cada grupo, por data (desempate pela criação).
  const withDate = tasks
    .filter((t) => t.dueDate !== null)
    .sort(
      (a, b) =>
        Number(a.status === "COMPLETED") - Number(b.status === "COMPLETED") ||
        dateOnly(a.dueDate ?? "").localeCompare(dateOnly(b.dueDate ?? "")) ||
        a.createdAt.localeCompare(b.createdAt),
    );

  // Abertas antes das concluídas; dentro de cada grupo, a mais antiga primeiro.
  const withoutDate = tasks
    .filter((t) => t.dueDate === null)
    .sort(
      (a, b) =>
        Number(a.status === "COMPLETED") - Number(b.status === "COMPLETED") ||
        a.createdAt.localeCompare(b.createdAt),
    );

  function renderColumn(title: string, list: Task[], emptyText: string) {
    return (
      <section>
        <h2 className={styles.columnTitle}>
          {title} ({list.length})
        </h2>

        {list.length === 0 ? (
          <p className={styles.empty}>{emptyText}</p>
        ) : (
          <ul className={styles.list}>
            {list.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                busy={busyId === task.id}
                onToggle={handleToggle}
                onEdit={(t) => setModal({ task: t })}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </section>
    );
  }

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Minhas Tarefas</h1>
          <p className={styles.subtitle}>Organize suas atividades</p>
        </div>

        <button
          type="button"
          className={styles.newButton}
          onClick={() => setModal({ task: null })}
        >
          <Plus size={18} /> Nova tarefa
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {rewardMessage && <p className={styles.reward}>{rewardMessage}</p>}

      {loading ? (
        <p>Carregando...</p>
      ) : (
        <div className={styles.columns}>
          {renderColumn(
            "Com data de vencimento",
            withDate,
            "Nenhuma tarefa com data.",
          )}
          {renderColumn(
            "Sem data de vencimento",
            withoutDate,
            "Nenhuma tarefa sem data.",
          )}
        </div>
      )}

      {modal && (
        <TaskFormModal
          task={modal.task}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
