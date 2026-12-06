# Caso de uso: Manter tarefas

Caso de uso **dependente**: exige uma conta existente e uma sessão ativa, e por isso **inclui** "Manter conta". Cobre o ciclo de vida da tarefa (criar, visualizar, editar, excluir), a conclusão e a reabertura, e a concessão de recompensas.

- **Histórias de usuário:** HU03, HU04 (e HU05, descrita em `progresso.md`)
- **Requisitos funcionais:** RF05, RF06, RF07, RF08, RF09, RF10
- **Regras de negócio:** RN03 a RN09, RN13
- **Requisitos não funcionais:** RNF02, RNF03, RNF04

## Modelo de dados

Tabela `Task` (`backend/prisma/schema.prisma`):

| Campo           | Tipo                  | Observação                                                      |
| --------------- | --------------------- | --------------------------------------------------------------- |
| `id`            | UUID                  | Gerado pelo sistema                                             |
| `title`         | texto                 | Obrigatório                                                     |
| `description`   | texto                 | Opcional                                                        |
| `dueDate`       | data                  | Opcional. `null` significa "Sem data"                           |
| `xp`            | inteiro               | 10, 20, 30, 50 ou 100. **Imutável** depois da criação           |
| `status`        | `OPEN` ou `COMPLETED` | Estado atual da tarefa                                          |
| `rewardGranted` | booleano              | `true` quando a recompensa já foi paga                          |
| `userId`        | UUID                  | Dono da tarefa. A exclusão do usuário remove a tarefa (cascata) |

`status` e `rewardGranted` são campos separados de propósito: reabrir uma tarefa muda o `status`, mas o `rewardGranted` continua `true`, e é isso que impede a recompensa de ser paga de novo (RN08).

## Endpoints

Todas as rotas exigem autenticação.

| Método e rota               | Corpo                                     | Resposta de sucesso                                    |
| --------------------------- | ----------------------------------------- | ------------------------------------------------------ |
| `POST /tasks`               | `title`, `description?`, `dueDate?`, `xp` | `201` com a tarefa criada                              |
| `GET /tasks`                | (nenhum)                                  | `200` com a lista de tarefas do usuário                |
| `GET /tasks/:id`            | (nenhum)                                  | `200` com a tarefa                                     |
| `PUT /tasks/:id`            | `title`, `description?`, `dueDate?`       | `200` com a tarefa atualizada                          |
| `DELETE /tasks/:id`         | (nenhum)                                  | `200` com `{ message: "Tarefa excluída com sucesso" }` |
| `PATCH /tasks/:id/complete` | (nenhum)                                  | `200` com `{ task, reward: { xp, coins } }`            |
| `PATCH /tasks/:id/reopen`   | (nenhum)                                  | `200` com a tarefa                                     |

### Validação

| Campo         | Regra                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `title`       | Obrigatório, até 100 caracteres (RN03)                                                             |
| `description` | Opcional, até 500 caracteres (RN04)                                                                |
| `dueDate`     | Opcional, no formato `AAAA-MM-DD`, e deve ser uma data real. Ausente ou `null` = "Sem data" (RN05) |
| `xp`          | Apenas na criação, e deve ser um dos valores de `ALLOWED_XP` (RN06)                                |
| `:id`         | Deve ser um UUID válido                                                                            |

O formato `AAAA-MM-DD` é o padrão de troca entre sistemas: não é ambíguo e é lido pelo banco e pelo JavaScript sem conversão. O front-end exibe as datas como "Hoje", "Amanhã" ou `DD/MM/AAAA`.

## Regras de negócio

**Propriedade dos dados (RNF02).** O dono vem sempre do token. Toda consulta filtra por `id` **e** `userId`, então a tarefa de outro usuário recebe o mesmo `404` de uma tarefa inexistente, sem revelar que o identificador existe.

**Campos que o cliente não controla.** O controller lê apenas os campos permitidos de cada operação. Se o corpo trouxer `status`, `rewardGranted` ou `userId`, eles são ignorados.

**XP fixo (RN07).** O `PUT` não valida nem grava o XP: um `xp` enviado na edição é simplesmente ignorado.

**Tarefa concluída é somente leitura.** Editar uma tarefa concluída é recusado (`409`, "Reabra a tarefa para poder editá-la"). O usuário precisa reabri-la antes. Excluir continua permitido.

**Exclusão (RN13).** Excluir uma tarefa não altera o XP nem os Coins do usuário, porque esses valores ficam registrados no `User`.

### Conclusão e recompensas (RN08, RN09, RNF04)

A tabela mostra o que `PATCH /tasks/:id/complete` faz em cada situação:

| Situação da tarefa              | Efeito                                                        |
| ------------------------------- | ------------------------------------------------------------- |
| Aberta, nunca recompensada      | Vira concluída, e o usuário recebe XP e Coins                 |
| Já concluída                    | Nada muda (a chamada é idempotente) e a recompensa vem zerada |
| Reaberta, já recompensada antes | Volta a concluída, sem nova recompensa                        |

**Conversão:** 1 Coin a cada 5 XP (`XP_PER_COIN`). Uma tarefa de 50 XP concede 50 XP e 10 Coins.

**Como evitar o pagamento duplicado.** A primeira conclusão acontece numa **transação** (`completeWithReward`, em `tasks.repository.ts`) com dois passos que valem juntos ou não valem:

1. Um `UPDATE` condicional marca a tarefa como concluída e paga **somente se** `rewardGranted` ainda é `false`, e informa quantas linhas alterou.
2. Se alterou uma linha, soma XP e Coins ao usuário (`increment`, calculado dentro do banco).

Se duas requisições chegarem ao mesmo tempo (clique duplo, duas abas), o banco só deixa uma alterar a linha. A outra encontra `rewardGranted = true`, altera zero linhas e não paga nada. A verificação e a gravação acontecem na mesma instrução, e por isso não existe intervalo entre "ler" e "gravar" em que as duas passariam.

## Erros

| Situação                               | Status | Mensagem                                       |
| -------------------------------------- | ------ | ---------------------------------------------- |
| Dados inválidos                        | `400`  | "Dados inválidos" (com `errors` por campo)     |
| ID mal formado                         | `400`  | "Dados inválidos", com "ID de tarefa inválido" |
| Sem token ou token inválido            | `401`  | Ver `conta.md`                                 |
| Tarefa inexistente ou de outro usuário | `404`  | "Tarefa não encontrada"                        |
| Edição de tarefa concluída             | `409`  | "Reabra a tarefa para poder editá-la"          |

## Interface

**Tela Tasks** (`/tasks`): duas colunas. À esquerda, as tarefas com data, ordenadas por vencimento; à direita, as sem data, da mais antiga para a mais nova. Em ambas, as abertas vêm antes das concluídas. Cada cartão tem a caixa de conclusão, título, descrição, vencimento (em vermelho se atrasada), XP e as ações Editar e Excluir.

**Formulário** (janela sobreposta): serve para criar e editar. A opção "Sem data" desabilita o campo de data, e na edição o XP aparece desabilitado.

**Conclusão:** marcar a caixa chama `complete`, e desmarcar chama `reopen`. Ao concluir, a tela mostra o que foi recebido ("+X XP e +Y Coins!") e atualiza o saldo, o nível e o XP.

## Onde está no código

**Back-end** (`backend/src/modules/tasks/`)

- `tasks.routes.ts`, `tasks.controller.ts`, `tasks.service.ts`, `tasks.repository.ts`
- `tasks.validators.ts`, `tasks.constants.ts` (`ALLOWED_XP` e `XP_PER_COIN`), `tasks.types.ts`

**Front-end** (`frontend/src`)

- `pages/tasks/Tasks.tsx`
- `components/taskCard/TaskCard.tsx`, `components/taskFormModal/TaskFormModal.tsx`
- `hooks/useTaskToggle.ts`: concluir e reabrir, compartilhado com a Home
- `constants/tasks.ts`, `utils/dates.ts`, `types/task.ts`

## Como verificar

1. Criar tarefas com e sem data: cada uma aparece na coluna correta.
2. Enviar um XP fora da lista (por exemplo, 15): o sistema recusa.
3. Editar uma tarefa e enviar `xp` ou `status` no corpo: os dois são ignorados.
4. Concluir uma tarefa de 10 XP: o usuário recebe 10 XP e 2 Coins.
5. Reabrir e concluir de novo: **nenhuma** recompensa nova, e o saldo não muda.
6. Excluir uma tarefa concluída: o XP e os Coins permanecem.
7. Com duas contas, tentar acessar, editar, concluir ou excluir a tarefa de outra: `404`.
8. Concorrência: disparar várias chamadas simultâneas a `complete` na mesma tarefa nova. Apenas uma resposta traz recompensa, e o XP do usuário aumenta uma única vez.

   ```bash
   TOKEN="..."; ID="..."
   for i in 1 2 3 4 5; do
     curl -s -X PATCH "http://localhost:3333/tasks/$ID/complete" \
       -H "Authorization: Bearer $TOKEN" -w "\n" &
   done
   wait
   ```
