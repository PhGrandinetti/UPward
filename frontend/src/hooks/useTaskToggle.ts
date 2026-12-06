import { useCallback, useState } from "react";
import { api, ApiError } from "../services/api";
import type { CompleteResponse, Task } from "../types/task";
import { useAuth } from "./useAuth";

/**
 * Hook que concluir e reabre tarefas, compartilhado pelas telas Home e Tasks.
 *
 * Concluir paga a recompensa só na primeira vez (RN08); desmarcar reabre. Depois
 * de uma conclusão, o perfil é recarregado para atualizar nível, XP e Coins.
 *
 * Como a exceção é tratada: qualquer falha da API (ApiError ou erro inesperado)
 * é capturada aqui e guardada em `error`, para a tela exibir a mensagem. A tela
 * não precisa de try/catch. O `finally` sempre libera o estado "ocupado".
 *
 * @param onUpdated Recebe a tarefa já atualizada, para a tela trocá-la na lista.
 * @returns `toggle` (a ação), `busyId` (tarefa em andamento, que desabilita o
 * checkbox contra cliques repetidos), `error` e `rewardMessage`.
 */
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
          const result = await api<CompleteResponse>(
            `/tasks/${task.id}/complete`,
            {
              method: "PATCH",
            },
          );
          onUpdated(result.task);

          // reward zerado = tarefa já recompensada antes (RN08): sem mensagem.
          if (result.reward.xp > 0) {
            setRewardMessage(
              `+${result.reward.xp} XP e +${result.reward.coins} Coins!`,
            );
          }

          await refreshUser(); // atualiza nível, XP e Coins na tela
        } else {
          onUpdated(
            await api<Task>(`/tasks/${task.id}/reopen`, { method: "PATCH" }),
          );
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
