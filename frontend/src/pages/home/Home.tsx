import { Coins } from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ProgressBar } from "../../components/progressBar/ProgressBar.tsx";
import { TaskItem } from "../../components/taskItem/TaskItem.tsx";
import { useAuth } from "../../hooks/useAuth";
import { useTaskToggle } from "../../hooks/useTaskToggle";
import { api, ApiError } from "../../services/api";
import type { Task } from "../../types/task";
import { dateOnly, todayString } from "../../utils/dates";
import styles from "./Home.module.css";

const FUTURE_LIMIT = 10;

// Cartão com título e contador, usado por cada bloco de tarefas.
function Panel({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.panelTitle}>
        {title}
        {count !== undefined && (
          <span className={styles.count}> ({count})</span>
        )}
      </h2>
      {children}
    </section>
  );
}

export function Home() {
  const { user } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const replaceTask = useCallback((updated: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }, []);

  const { toggle, busyId, error, rewardMessage } = useTaskToggle(replaceTask);

  useEffect(() => {
    api<Task[]>("/tasks")
      .then(setTasks)
      .catch((err) =>
        setLoadError(err instanceof ApiError ? err.message : "Erro inesperado"),
      )
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null; // dentro de rota protegida, o usuário sempre existe

  // Agrupamento feito aqui, com a data local do navegador (evita o erro de fuso do UTC).
  const today = todayString();
  const isOpen = (t: Task) => t.status === "OPEN";
  const byCreation = (a: Task, b: Task) =>
    a.createdAt.localeCompare(b.createdAt);
  const byDueDate = (a: Task, b: Task) =>
    dateOnly(a.dueDate ?? "").localeCompare(dateOnly(b.dueDate ?? "")) ||
    byCreation(a, b);

  // Hoje: abertas e concluídas, em ordem de criação (a lista não "pula" ao marcar).
  const todayTasks = tasks
    .filter((t) => t.dueDate !== null && dateOnly(t.dueDate) === today)
    .sort(byCreation);

  // Os demais blocos mostram só tarefas abertas.
  const noDateTasks = tasks
    .filter((t) => t.dueDate === null && isOpen(t))
    .sort(byCreation);

  const overdueTasks = tasks
    .filter(
      (t) => t.dueDate !== null && dateOnly(t.dueDate) < today && isOpen(t),
    )
    .sort(byDueDate);

  const futureAll = tasks
    .filter(
      (t) => t.dueDate !== null && dateOnly(t.dueDate) > today && isOpen(t),
    )
    .sort(byDueDate);
  const futureTasks = futureAll.slice(0, FUTURE_LIMIT);

  // Barra do dia: concluídas ÷ total de hoje.
  const doneToday = todayTasks.filter((t) => !isOpen(t)).length;
  const todayPercent = todayTasks.length
    ? Math.round((doneToday / todayTasks.length) * 100)
    : 0;

  const { progress } = user;
  const firstName = user.name.trim().split(/\s+/)[0];

  function renderList(
    list: Task[],
    options: {
      showDate?: boolean;
      overdue?: boolean;
      showDescription?: boolean;
    } = {},
  ) {
    return (
      <ul className={styles.list}>
        {list.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            busy={busyId === task.id}
            onToggle={toggle}
            showDate={options.showDate}
            overdue={options.overdue}
            showDescription={options.showDescription}
          />
        ))}
      </ul>
    );
  }

  return (
    <div>
      <h1 className={styles.greeting}>Olá, {firstName}!</h1>

      <div className={styles.stats}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Level</h2>
          <p className={styles.cardValue}>Level {progress.level}</p>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>XP</h2>
          <p className={styles.cardSmall}>
            {progress.xpInLevel} / {progress.xpForNextLevel} XP
          </p>
          <ProgressBar
            percent={progress.progressPercent}
            label="Progresso para o próximo nível"
          />
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            Coins <Coins size={22} />
          </h2>
          <p className={styles.cardValue}>{user.coins} Coins</p>
        </section>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {rewardMessage && <p className={styles.reward}>{rewardMessage}</p>}
      {loadError && <p className={styles.error}>{loadError}</p>}

      {loading ? (
        <p>Carregando...</p>
      ) : (
        <div className={styles.panels}>
          <Panel title="Tasks de hoje">
            {todayTasks.length === 0 ? (
              <p className={styles.empty}>Nenhuma tarefa para hoje.</p>
            ) : (
              <>
                {renderList(todayTasks, { showDescription: true })}
                <div className={styles.progressArea}>
                  <span>Progresso</span>
                  <ProgressBar
                    percent={todayPercent}
                    label="Progresso das tarefas de hoje"
                  />
                  <span>{todayPercent}%</span>
                </div>
              </>
            )}
          </Panel>

          <Panel title="Sem data" count={noDateTasks.length}>
            {noDateTasks.length === 0 ? (
              <p className={styles.empty}>Nenhuma tarefa sem data.</p>
            ) : (
              renderList(noDateTasks)
            )}
          </Panel>

          <Panel title="Atrasadas" count={overdueTasks.length}>
            {overdueTasks.length === 0 ? (
              <p className={styles.empty}>Nenhuma tarefa atrasada.</p>
            ) : (
              renderList(overdueTasks, { showDate: true, overdue: true })
            )}
          </Panel>

          <Panel title="Próximas" count={futureAll.length}>
            {futureTasks.length === 0 ? (
              <p className={styles.empty}>Nenhuma tarefa futura.</p>
            ) : (
              <>
                {renderList(futureTasks, { showDate: true })}
                {futureAll.length > FUTURE_LIMIT && (
                  <p className={styles.empty}>
                    Mostrando {FUTURE_LIMIT} de {futureAll.length}. Veja todas
                    em Tasks.
                  </p>
                )}
              </>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
