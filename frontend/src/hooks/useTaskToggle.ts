import { useCallback, useState } from "react";
import { api, ApiError } from "../services/api";
import type { CompleteResponse, Task } from "../types/task";
import { useAuth } from "./useAuth";

// Concluir (paga a recompensa na primeira vez) e reabrir uma tarefa.
// onUpdated recebe a tarefa já atualizada, para a tela trocá-la na lista.
export function useTaskToggle(onUpdated: (task: Task) => void) {
  const { refreshUser } = useAuth();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [rewardMessage, setRewardMessage] = useState("");

  const toggle = useCallback(
    async (task: Task) => {
      setBusyId(task.id);
      setError("");
      setRewardMessage("");

      try {
        if (task.status === "OPEN") {
          const result = await api<CompleteResponse>(`/tasks/${task.id}/complete`, {
            method: "PATCH",
          });
          onUpdated(result.task);

          // reward zerado = tarefa já recompensada antes (RN08): sem mensagem.
          if (result.reward.xp > 0) {
            setRewardMessage(`+${result.reward.xp} XP e +${result.reward.coins} Coins!`);
          }

          await refreshUser(); // atualiza nível, XP e Coins na tela
        } else {
          onUpdated(await api<Task>(`/tasks/${task.id}/reopen`, { method: "PATCH" }));
        }
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Erro inesperado");
      } finally {
        setBusyId(null);
      }
    },
    [onUpdated, refreshUser],
  );

  return { toggle, busyId, error, rewardMessage };
}