# UPward

**Plataforma web de organização pessoal com gamificação.**
Crie tarefas, conclua-as e ganhe XP e Coins para evoluir de nível.

**Aplicação publicada:** https://miraculous-ambition-production-49729468.up.railway.app

> A aplicação foi publicada para a avaliação da disciplina e pode ficar indisponível depois do fim do período gratuito da hospedagem. Para testar, o cadastro é aberto e não exige confirmação de e-mail: crie uma conta com um **e-mail fictício** (por exemplo, `nome@email.com`) e uma senha de teste. Não use seus dados reais.

---

## Sobre o projeto

O UPward transforma a lista de tarefas em uma experiência de progresso. O usuário organiza suas atividades, e cada tarefa concluída rende XP e Coins, que alimentam um sistema de níveis. O sistema é **individual**: cada pessoa tem a sua conta, as suas tarefas e o seu progresso, sem interação entre usuários.

O UPward incentiva a organização, mas não promete criar hábitos nem aumentar a produtividade.

Projeto desenvolvido para a disciplina de Programação Avançada (UFRN, ECT), como Produto Mínimo Viável (MVP).

## Capturas de tela

| Home                       | Tarefas                          | Loja                       | Perfil                         |
| -------------------------- | -------------------------------- | -------------------------- | ------------------------------ |
| ![Home](docs/img/home.png) | ![Tarefas](docs/img/tarefas.png) | ![Loja](docs/img/loja.png) | ![Perfil](docs/img/perfil.png) |

## Funcionalidades

| Área            | O que o usuário pode fazer                                                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Conta**       | Criar conta, entrar, editar nome, nickname e e-mail, sair e excluir a conta (com todos os dados)                                                     |
| **Tarefas**     | Criar, visualizar, editar e excluir tarefas, concluir e reabrir. Cada tarefa tem título, descrição opcional, data de vencimento (ou "Sem data") e XP |
| **Recompensas** | Ganhar XP e Coins na primeira conclusão de cada tarefa                                                                                               |
| **Progresso**   | Acompanhar nível, XP, barra de progresso, saldo de Coins e as tarefas por prazo (hoje, sem data, atrasadas e próximas)                               |
| **Loja**        | Consultar recompensas ilustrativas e seus preços em Coins (sem compras no MVP)                                                                       |

### Regras de gamificação

- **XP por tarefa:** 10, 20, 30, 50 ou 100. O valor é escolhido na criação e **não pode ser alterado**.
- **Coins:** 1 Coin a cada 5 XP, concedidos apenas na **primeira** conclusão da tarefa. Reabrir e concluir de novo não paga outra vez, e excluir uma tarefa não remove o que já foi ganho.
- **Nível:** calculado a partir do XP total. O XP para sair do nível _n_ é `100 × 1,15^(n−1)`, arredondado: cada nível exige 15% a mais que o anterior.

| Nível | XP para o próximo | XP total ao chegar nele |
| ----- | ----------------- | ----------------------- |
| 1     | 100               | 0                       |
| 2     | 115               | 100                     |
| 3     | 132               | 215                     |
| 4     | 152               | 347                     |
| 5     | 175               | 499                     |
| 6     | 201               | 674                     |

## Tecnologias

| Camada                 | Tecnologias                                                               |
| ---------------------- | ------------------------------------------------------------------------- |
| **Front-end**          | React, TypeScript, Vite, React Router, CSS Modules, lucide-react (ícones) |
| **Back-end**           | Node.js, Express, TypeScript, express-validator, bcrypt, jsonwebtoken     |
| **Banco de dados**     | PostgreSQL com Prisma ORM                                                 |
| **Comunicação**        | API REST (JSON)                                                           |
| **Hospedagem**         | Railway (front-end, back-end e banco)                                     |
| **Controle de versão** | Git e GitHub                                                              |

## Arquitetura

O projeto é dividido em duas aplicações independentes, `backend` e `frontend`, que se comunicam por uma API REST.

### Back-end

O back-end é organizado em **módulos** por funcionalidade, e cada módulo segue as mesmas camadas, com responsabilidades separadas:

```
rota  →  controller  →  service  →  repository  →  banco
```

| Camada         | Responsabilidade                                                |
| -------------- | --------------------------------------------------------------- |
| **rota**       | Define a URL, a validação e a proteção por login                |
| **controller** | Recebe a requisição, chama o service e devolve a resposta       |
| **service**    | Aplica as regras de negócio (nunca acessa o Prisma diretamente) |
| **repository** | Conversa com o banco (nunca contém regra de negócio)            |

### Front-end

O front-end é uma aplicação de página única (SPA) em React, organizada por papel de cada pasta:

```
página  →  hook / contexto  →  services/api  →  API do back-end
```

| Pasta                        | Responsabilidade                                                                                                                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **pages**                    | Uma tela por rota (Login, Register, Home, Tasks, Shop, Profile)                                                                                                                                           |
| **components**               | Peças reutilizáveis, sem conhecimento de rotas (cartão de tarefa, formulário em janela, barra de progresso, sidebar)                                                                                      |
| **layouts**                  | Estrutura das telas autenticadas: barra superior, sidebar e a tela da rota atual                                                                                                                          |
| **contexts e hooks**         | O `AuthProvider` guarda o usuário logado e as ações de sessão (login, logout, atualização do perfil), e o `useTaskToggle` concentra concluir e reabrir tarefas, compartilhado pela Home e pela tela Tasks |
| **routes**                   | Guardas de rota: telas autenticadas exigem login, e login e cadastro redirecionam quem já está logado                                                                                                     |
| **services**                 | Cliente único da API: anexa o token, padroniza os erros (`ApiError`) e encerra a sessão quando o servidor recusa o token                                                                                  |
| **utils, constants e types** | Funções de data, tratamento de erros por campo, listas fixas e tipos TypeScript                                                                                                                           |

### Estrutura de pastas

```
UPward/
├── backend/
│   ├── prisma/                  # schema.prisma e migrations
│   ├── prisma7.config.ts        # configuração da CLI do Prisma
│   └── src/
│       ├── config/              # variáveis de ambiente e cliente do Prisma
│       ├── modules/
│       │   ├── auth/            # cadastro e login
│       │   ├── users/           # perfil e cálculo de nível
│       │   └── tasks/           # tarefas, conclusão e recompensas
│       ├── shared/              # erros, middlewares e validações comuns
│       ├── app.ts               # monta o Express
│       └── server.ts            # inicia o servidor
├── frontend/
│   └── src/
│       ├── pages/               # telas
│       ├── components/          # peças reutilizáveis
│       ├── layouts/             # estrutura das telas autenticadas
│       ├── contexts/ hooks/     # sessão do usuário e lógica compartilhada
│       ├── routes/              # proteção das rotas
│       ├── services/            # cliente da API
│       └── utils/ constants/ types/ styles/
└── docs/                        # documentação dos casos de uso
```

## Como executar localmente

### Pré-requisitos

- Node.js 22 ou superior
- PostgreSQL (desenvolvido e testado com a versão 17)
- Git

### 1. Clonar o repositório

```bash
git clone https://github.com/PhGrandinetti/UPward.git
cd UPward
```

### 2. Criar o banco de dados

No console do PostgreSQL (`sudo -u postgres psql`, no Linux), escolha uma senha:

```sql
CREATE USER upward_user WITH PASSWORD 'sua_senha_aqui';
CREATE DATABASE upward_db OWNER upward_user;
```

> Para **criar novas migrations** durante o desenvolvimento (`prisma migrate dev`), o usuário também precisa da permissão `CREATEDB` (`ALTER USER upward_user CREATEDB;`), usada pelo Prisma para um banco temporário de verificação. Para apenas executar o projeto, isso não é necessário.

### 3. Back-end

```bash
cd backend
npm install
cp .env.example .env        # edite o .env com os seus valores (tabela abaixo)
npx prisma migrate deploy   # cria as tabelas
npx prisma generate         # gera o cliente do Prisma
npm run dev                 # http://localhost:3333
```

Para gerar um `JWT_SECRET` seguro: `openssl rand -hex 48`.

| Variável         | Descrição                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`   | Conexão com o PostgreSQL, ex.: `postgresql://upward_user:sua_senha_aqui@localhost:5432/upward_db`                                      |
| `JWT_SECRET`     | Segredo usado para assinar os tokens de login (obrigatório)                                                                            |
| `JWT_EXPIRES_IN` | Validade do token. Padrão: `1d`                                                                                                        |
| `BCRYPT_SALT`    | Custo do hash de senhas. Padrão: `10`. Valores de 10 a 12 são recomendados, e cada ponto a mais dobra o tempo de cada login e cadastro |
| `PORT`           | Porta do servidor. Padrão: `3333`                                                                                                      |

O servidor não inicia se `DATABASE_URL` ou `JWT_SECRET` estiverem ausentes, e a mensagem informa qual variável falta.

### 4. Front-end

Em outro terminal:

```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3333
npm run dev                 # http://localhost:5173
```

### Build de produção

```bash
cd backend && npm run build && npm start     # gera o cliente do Prisma, compila e executa
cd frontend && npm run build                 # gera os arquivos estáticos em dist/
```

## API

Rotas protegidas exigem o cabeçalho `Authorization: Bearer <token>`. Erros seguem o formato `{ "message": "..." }`, e erros de validação trazem também `errors` (campo e mensagem).

| Método   | Rota                     | Descrição                                              |
| -------- | ------------------------ | ------------------------------------------------------ |
| `POST`   | `/auth/register`         | Cria a conta                                           |
| `POST`   | `/auth/login`            | Autentica e devolve o token                            |
| `GET`    | `/users/me`              | Perfil, XP, Coins e progresso de nível                 |
| `PUT`    | `/users/me`              | Edita nome, nickname e e-mail                          |
| `DELETE` | `/users/me`              | Exclui a conta e os dados associados                   |
| `POST`   | `/tasks`                 | Cria uma tarefa                                        |
| `GET`    | `/tasks`                 | Lista as tarefas do usuário                            |
| `GET`    | `/tasks/:id`             | Busca uma tarefa                                       |
| `PUT`    | `/tasks/:id`             | Edita uma tarefa (o XP não muda)                       |
| `DELETE` | `/tasks/:id`             | Exclui uma tarefa                                      |
| `PATCH`  | `/tasks/:id/complete`    | Conclui a tarefa e paga a recompensa na primeira vez   |
| `PATCH`  | `/tasks/:id/reopen`      | Reabre a tarefa (sem devolver nem repetir recompensas) |
| `GET`    | `/health` e `/health/db` | Verificação do servidor e da conexão com o banco       |

A identidade do usuário **sempre vem do token**, e nunca da URL ou do corpo da requisição. Por isso o perfil fica em `/users/me`, e todas as consultas de tarefas filtram pelo dono.

## Publicação (Railway)

O projeto roda em três serviços do mesmo projeto no Railway:

| Serviço        | Configuração                                                                                                                                                                           |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **PostgreSQL** | Banco gerenciado pelo Railway                                                                                                                                                          |
| **Back-end**   | Diretório raiz `backend`, comando de pré-deploy `npx prisma migrate deploy`, variáveis `DATABASE_URL` (referência ao serviço do banco), `JWT_SECRET`, `JWT_EXPIRES_IN` e `BCRYPT_SALT` |
| **Front-end**  | Diretório raiz `frontend` e a variável `VITE_API_URL` com o endereço público do back-end (definida antes do build, pois o Vite grava o valor no código gerado)                         |

As migrations rodam no pré-deploy, e não no build, porque o build não tem acesso ao banco.

## Decisões técnicas

- **Recompensa única e à prova de concorrência.** A primeira conclusão é uma transação: um `UPDATE` condicional (`rewardGranted = false`) marca a tarefa e informa quantas linhas alterou. Em duas requisições simultâneas, só uma altera a linha e paga, então não há como pagar duas vezes por clique duplo ou duas abas. O `status` e o `rewardGranted` são campos separados justamente para que reabrir não libere nova recompensa.
- **Nível calculado, não armazenado.** O banco guarda só o XP total, e o nível é derivado dele, então ajustar a fórmula não exige migração de dados.
- **Autenticação sem estado (JWT).** O token é assinado com HS256 e leva só o identificador do usuário. A senha é guardada somente como hash (bcrypt), e as respostas de login e de erro não revelam se um e-mail existe.
- **Tratamento de erros centralizado.** Regras violadas lançam `AppError` com o status HTTP, e um único middleware as converte em resposta. Falhas inesperadas viram um erro genérico, sem expor detalhes internos.
- **Datas sem fuso.** A tarefa guarda só a data, e o front-end compara textos `AAAA-MM-DD` no fuso local, evitando que o dia mude por causa do UTC.
- **`PUT` na edição.** Os formulários enviam todos os campos, e a atualização completa simplifica a validação e o tratamento de "Sem data".

## Limitações conhecidas

- O encerramento de sessão remove o token do navegador, mas o servidor não guarda sessões: um token já emitido continua válido até expirar.
- O token fica no `localStorage`. O cookie `httpOnly` seria mais seguro, mas exigiria mudanças no back-end.
- Não há recuperação de senha, confirmação de e-mail nem limite de tentativas de login.
- A foto de perfil e a loja são apenas ilustrativas.
- O CORS aceita qualquer origem (a API usa token no cabeçalho, e não cookie).

## Documentação

A documentação dos casos de uso está na pasta [`docs`](docs):

- [`conta.md`](docs/conta.md): cadastro, acesso, perfil e exclusão da conta
- [`tarefas.md`](docs/tarefas.md): tarefas, conclusão e recompensas
- [`progresso.md`](docs/progresso.md): nível, Home e loja

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).

## Autor

Paulo Henrique Grandinetti de Lima Leite
