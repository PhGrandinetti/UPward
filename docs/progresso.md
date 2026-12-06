# Progresso, Home e loja

Este documento complementa os casos de uso **Manter tarefas** (a parte de acompanhamento do progresso) e **Consultar loja**.

- **Histórias de usuário:** HU05 e HU06
- **Requisitos funcionais:** RF11, RF12, RF13, RF14
- **Regras de negócio:** RN10, RN14

## Progressão de nível (RF11, RN10)

O nível **não é guardado no banco**: é calculado a partir do XP total acumulado (`totalXp`, no registro do usuário). Assim, se a fórmula mudar, não há dados a migrar.

**Regra:** o XP necessário para sair do nível _n_ e chegar ao nível _n+1_ é

```
XP(n) = arredondar( 100 × 1,15^(n − 1) )
```

Ou seja, o primeiro nível exige 100 XP, e cada nível seguinte exige 15% a mais que o anterior.

| Nível | XP para o próximo nível | XP total acumulado ao chegar nele |
| ----- | ----------------------- | --------------------------------- |
| 1     | 100                     | 0                                 |
| 2     | 115                     | 100                               |
| 3     | 132                     | 215                               |
| 4     | 152                     | 347                               |
| 5     | 175                     | 499                               |
| 6     | 201                     | 674                               |
| 7     | 231                     | 875                               |

**Algoritmo** (`calculateProgress`, em `backend/src/modules/users/users.progress.ts`): parte do nível 1 e, enquanto o XP restante for suficiente para o nível atual, desconta o custo dele e sobe um nível. O que sobra é o XP dentro do nível atual.

**Arredondamento:** usa-se `Math.round`. Em ponto flutuante, `100 × 1,15` resulta em `114,99999999999999`, e arredondar para baixo daria 114 em vez de 115.

## Dados de progresso (RF12)

O campo `progress` é devolvido por `GET /users/me`, pelo login (`POST /auth/login`) e pela edição do perfil (`PUT /users/me`):

```json
{
  "progress": {
    "level": 2,
    "xpInLevel": 10,
    "xpForNextLevel": 115,
    "progressPercent": 8
  }
}
```

| Campo             | Significado                                       |
| ----------------- | ------------------------------------------------- |
| `level`           | Nível atual                                       |
| `xpInLevel`       | XP já acumulado dentro do nível atual             |
| `xpForNextLevel`  | XP que o nível atual exige para subir             |
| `progressPercent` | Porcentagem da barra (0 a 99), pronta para exibir |

O saldo de Coins é o campo `coins` do usuário. Ele aumenta com as conclusões de tarefas (1 Coin a cada 5 XP, na primeira conclusão) e não é reduzido por nenhuma operação do MVP.

## Home (`/home`)

**Cartões:** o nível atual, o XP acumulado no nível com a barra de progresso (`xpInLevel / xpForNextLevel`) e o saldo de Coins. Eles são atualizados sem recarregar a página quando uma tarefa é concluída.

**Blocos de tarefas.** A tela busca `GET /tasks` e agrupa as tarefas no front-end, usando a **data local do navegador** (usar a data do servidor, que está em UTC, trocaria o dia a partir das 21h no horário de Brasília):

| Bloco         | Conteúdo                                                                                                                            |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Tasks de hoje | Tarefas que vencem hoje, concluídas e abertas, com a descrição. Ao final, uma barra de progresso: tarefas concluídas ÷ total do dia |
| Sem data      | Tarefas abertas sem data de vencimento, da mais antiga para a mais nova                                                             |
| Atrasadas     | Tarefas abertas com vencimento anterior a hoje, da mais antiga para a mais recente                                                  |
| Próximas      | Tarefas abertas com vencimento futuro, as 10 mais próximas (há um aviso quando existem mais)                                        |

Os blocos "Sem data", "Atrasadas" e "Próximas" mostram só tarefas abertas, e uma tarefa concluída sai deles, mas continua visível na tela Tasks. As tarefas podem ser concluídas e reabertas diretamente na Home.

**Barra lateral** (`Sidebar.tsx`): em todas as telas autenticadas, exibe o avatar com as iniciais, o nickname, o nível atual, os links de navegação (Home, Tasks, Shop, Profile, RF14) e o botão "Sair".

## Loja demonstrativa (RF13, RN14)

A loja é **apenas ilustrativa**: não há compra, resgate nem transação com Coins.

- Os itens ficam numa lista fixa no front-end (`SHOP_ITEMS`, em `constants/shopItems.ts`). Não há endpoint nem tabela no banco, porque o conteúdo é estático e não pertence a nenhum usuário.
- Cada item tem ícone, título, descrição e preço em Coins, acompanhados da indicação "Recompensa ilustrativa".
- O saldo exibido é o `coins` do usuário autenticado, o mesmo da Home.

| Item                     | Preço     |
| ------------------------ | --------- |
| Pular uma tarefa         | 50 Coins  |
| 1 hora extra de lazer    | 100 Coins |
| Recompensa Personalizada | 150 Coins |
| Descanso de 30 minutos   | 75 Coins  |

## Onde está no código

**Back-end:** `backend/src/modules/users/users.progress.ts` (regra de nível), `users.service.ts` e `auth.service.ts` (que acrescentam o `progress` às respostas).

**Front-end** (`frontend/src`):

- `pages/home/Home.tsx`, `components/progressBar/ProgressBar.tsx`, `components/taskItem/TaskItem.tsx`
- `components/sidebar/Sidebar.tsx`, `layouts/AppLayout.tsx`
- `pages/shop/Shop.tsx`, `constants/shopItems.ts`
- `utils/dates.ts`: manipulação das datas locais

## Como verificar

1. Conta nova: Level 1, `0 / 100 XP` e 0 Coins.
2. Concluir tarefas de 100 XP: o nível sobe para 2 e a barra volta quase vazia, mostrando `/ 115 XP`.
3. Conferir se o nível da barra lateral acompanha o da Home, sem recarregar.
4. Criar tarefas para hoje, ontem, o futuro e sem data: cada uma cai no bloco correto.
5. Concluir uma tarefa de hoje: a barra do dia avança (1 de 3 concluídas = 33%).
6. Com 11 tarefas futuras, a Home mostra 10 e o aviso "Mostrando 10 de 11".
7. Abrir a loja: os 4 itens aparecem, o saldo bate com o da Home e o botão não executa nenhuma ação.
