# Caso de uso: Manter conta

Caso de uso **independente** do UPward. Cobre o cadastro, o acesso, o gerenciamento do perfil, o encerramento da sessão e a exclusão da conta.

- **Histórias de usuário:** HU01 e HU02
- **Requisitos funcionais:** RF01, RF02, RF03, RF04
- **Regras de negócio:** RN01, RN02, RN11, RN12
- **Requisitos não funcionais:** RNF01, RNF02, RNF03

## Visão geral do fluxo

1. O Organizador cria a conta (`POST /auth/register`). A tela de cadastro, em seguida, realiza o login com as mesmas credenciais.
2. Nos acessos seguintes, informa e-mail e senha (`POST /auth/login`) e recebe um token JWT.
3. O token é enviado em todas as chamadas protegidas, no cabeçalho `Authorization: Bearer <token>`.
4. Com a sessão ativa, consulta, edita ou exclui o perfil (`/users/me`).
5. Para sair, o front-end remove o token do navegador.

## Endpoints

| Método e rota         | Corpo da requisição                     | Resposta de sucesso                                     |
| --------------------- | --------------------------------------- | ------------------------------------------------------- |
| `POST /auth/register` | `name`, `nickname`, `email`, `password` | `201` com os dados públicos do usuário                  |
| `POST /auth/login`    | `email`, `password`                     | `200` com `{ token, user }`                             |
| `GET /users/me`       | (nenhum)                                | `200` com o usuário e o campo `progress`                |
| `PUT /users/me`       | `name`, `nickname`, `email`             | `200` com o usuário atualizado                          |
| `DELETE /users/me`    | (nenhum)                                | `200` com `{ message: "Usuário deletado com sucesso" }` |

As rotas `/users/me` exigem autenticação. O identificador do usuário **nunca** é recebido pela URL ou pelo corpo: ele vem do token. Por isso não existe a rota `/users/:id`, e um usuário não consegue acessar a conta de outro (RNF02 e RN11).

### Regras de validação

| Campo      | Regra                                                                     |
| ---------- | ------------------------------------------------------------------------- |
| `name`     | Obrigatório, até 100 caracteres                                           |
| `nickname` | De 3 a 20 caracteres: letras, números e `_`                               |
| `email`    | Formato de e-mail válido; é convertido para minúsculas antes de ser salvo |
| `password` | De 8 a 72 caracteres (o bcrypt ignora o que passa de 72 bytes)            |

## Regras de negócio

- **RN01 e RN02:** e-mail e nickname são únicos. A garantia final está nos índices únicos do banco (`schema.prisma`), e o service faz a checagem antes para devolver uma mensagem clara. Na edição do perfil, o próprio usuário não conta como conflito.
- **RN12:** ao excluir a conta, as tarefas são removidas pelo banco (`ON DELETE CASCADE` na relação `Task → User`). O XP e os Coins fazem parte do registro do usuário e saem junto com ele.
- **RNF01:** a senha é guardada apenas como hash (bcrypt, com o custo definido por variável de ambiente). A senha em texto puro nunca é gravada, e o hash nunca é devolvido pela API (o `select` do repository lista só os campos públicos).

## Erros

Toda resposta de erro tem o formato `{ "message": "..." }`. Erros de validação trazem também `errors`, uma lista `{ field, message }` que permite exibir cada mensagem junto ao campo.

| Situação                               | Status | Mensagem                                                                          |
| -------------------------------------- | ------ | --------------------------------------------------------------------------------- |
| Dados inválidos                        | `400`  | "Dados inválidos" (com `errors`)                                                  |
| E-mail já cadastrado                   | `409`  | "E-mail já cadastrado"                                                            |
| Nickname em uso                        | `409`  | "Nickname já está em uso"                                                         |
| Credenciais incorretas                 | `401`  | "Credenciais inválidas" (a mesma mensagem para e-mail inexistente e senha errada) |
| Sem token                              | `401`  | "Token não informado"                                                             |
| Token em formato incorreto             | `401`  | "Token mal formatado"                                                             |
| Token adulterado ou expirado           | `401`  | "Token inválido ou expirado"                                                      |
| Conta já excluída (token ainda válido) | `401`  | "Sessão inválida"                                                                 |
| Falha inesperada                       | `500`  | "Erro interno do servidor" (sem detalhes internos)                                |

## Autenticação e sessão

- O token é um JWT assinado com HS256. O campo `sub` guarda o identificador do usuário, e a validade vem da variável `JWT_EXPIRES_IN` (padrão: 1 dia). O payload não contém dados sensíveis.
- O middleware `authenticate` verifica a assinatura, fixa o algoritmo aceito (HS256) e coloca o identificador em `req.userId`.
- **Encerramento de sessão (RF03):** não há endpoint. O front-end remove o token do `localStorage`, e as rotas protegidas passam a redirecionar para o login.

### Limitações conhecidas

- O servidor não guarda sessões, então um token já emitido continua válido até expirar, mesmo depois do logout. Invalidá-lo exigiria uma lista de tokens revogados.
- O token fica no `localStorage`, que é legível por scripts da própria página. O cookie `httpOnly` seria mais seguro, mas exigiria mudanças no back-end.
- Não há recuperação de senha nem limite de tentativas de login (fora do escopo do MVP).

## Onde está no código

**Back-end** (`backend/src`)

- `modules/auth/`: rotas, controller, service e validações do cadastro e do login
- `modules/users/`: rotas, controller, service e repository do perfil
- `shared/middlewares/authenticate.ts`: autenticação por token
- `shared/validators/userFields.ts`: regras de nome, nickname e e-mail, compartilhadas
- `prisma/schema.prisma`: modelo `User` e índices únicos

**Front-end** (`frontend/src`)

- `pages/register/Register.tsx`, `pages/login/Login.tsx`, `pages/profile/Profile.tsx`
- `contexts/AuthProvider.tsx` e `hooks/useAuth.ts`: sessão do usuário
- `routes/guards.tsx`: proteção das rotas
- `components/sidebar/Sidebar.tsx`: botão "Sair"

## Como verificar

1. Cadastrar com dados válidos: a conta é criada e o login ocorre em seguida.
2. Cadastrar o mesmo e-mail (ou o mesmo nickname) novamente: o sistema recusa com `409`.
3. Enviar o formulário vazio: cada campo exibe a sua mensagem.
4. Entrar com senha errada e com e-mail inexistente: a mensagem é a mesma nos dois casos.
5. Alterar o perfil, e depois cancelar: os valores originais são restaurados.
6. Salvar o perfil com e-mail ou nickname de outra conta: o sistema recusa.
7. Recarregar a página logado: a sessão se mantém. Abrir `/home` sem sessão: o sistema redireciona para o login.
8. Excluir a conta: o login com os mesmos dados deixa de funcionar, e as tarefas somem junto.
