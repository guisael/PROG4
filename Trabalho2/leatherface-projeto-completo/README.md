# Leatherface Wiki — Integração Front-end e Back-end

Projeto prático de consolidação dos conceitos de desenvolvimento de servidores de
aplicação (Back-end), persistência de dados (Banco de Dados) e integração completa
com o Front-end (Leatherface Wiki), conforme a especificação do trabalho.

A entidade de conteúdo escolhida foi **Curiosidade** (equivalente a "Post"/"Notícia"),
usada na seção "Contador de Curiosidades" da página. Ela contempla todos os campos
obrigatórios pedidos na especificação:

| Campo da especificação            | Campo no banco (`curiosidades`) |
|------------------------------------|----------------------------------|
| Título                             | `titulo`                        |
| Conteúdo/Texto                     | `conteudo`                      |
| Imagem                             | `imagem`                        |
| Ordenação de Apresentação           | `ordem`                         |

## Estrutura do projeto

```
projeto/
├── backend/            # API REST (Node.js + Express + SQLite + JWT)
│   ├── src/
│   │   ├── app.js              # configuração do Express (usada também nos testes)
│   │   ├── server.js           # ponto de entrada (sobe o servidor HTTP)
│   │   ├── seed.js             # popula o banco com usuário admin + curiosidades iniciais
│   │   ├── config/db.js        # conexão SQLite + criação das tabelas
│   │   ├── models/             # acesso a dados (User, Curiosidade)
│   │   ├── controllers/        # regras de negócio das rotas
│   │   ├── middleware/         # middleware de autenticação JWT
│   │   └── routes/             # definição das rotas da API
│   ├── tests/                  # suíte de testes unitários (Jest + Supertest)
│   ├── package.json
│   └── .env.example
└── frontend/
    └── leatherface.html # front-end original, agora 100% dinâmico via fetch/API
```

## 1. Instalação e configuração do ambiente

Pré-requisitos: **Node.js 18+** (testado com Node 22) e npm.

```bash
cd backend
npm install
cp .env.example .env   # ajuste as variáveis se necessário
```

Variáveis de ambiente (`.env`):

| Variável          | Descrição                                   | Padrão                         |
|-------------------|----------------------------------------------|--------------------------------|
| `PORT`            | Porta HTTP da API                             | `3000`                         |
| `JWT_SECRET`       | Chave secreta usada para assinar os tokens JWT| (defina uma chave forte)       |
| `JWT_EXPIRES_IN`   | Tempo de expiração do token                   | `2h`                            |
| `DB_FILE`          | Caminho do arquivo SQLite                     | `./data/database.sqlite`       |

## 2. Populando o banco (seed)

Cria automaticamente um usuário administrador e as 10 curiosidades originais do site:

```bash
npm run seed
```

Usuário criado: **admin** / senha: **admin123** — troque a senha em um ambiente real.

## 3. Executando o servidor

```bash
npm start          # produção
npm run dev        # desenvolvimento, com reinício automático (--watch)
```

A API sobe por padrão em `http://localhost:3000`. Teste rapidamente com:

```bash
curl http://localhost:3000/api/health
```

## 4. Executando os testes unitários

```bash
npm test
```

A suíte cobre, entre outras regras de negócio:
- Registro e login de usuários (incluindo validações e credenciais inválidas).
- Proteção de rotas: acesso sem token ou com token inválido é rejeitado (401).
- CRUD completo da entidade `Curiosidade` (criar, listar, buscar por id, atualizar,
  excluir), validação de campos obrigatórios e ordenação por `ordem`.

Os testes rodam contra um banco SQLite em memória (`DB_FILE=:memory:`), isolado do
banco de desenvolvimento, então não é necessário rodar `npm run seed` antes.

## 5. Mapeamento dos endpoints da API

### Autenticação

| Método | Rota                | Protegida? | Descrição                                  |
|--------|----------------------|:----------:|---------------------------------------------|
| POST   | `/api/auth/register` | Não        | Cria um novo usuário                        |
| POST   | `/api/auth/login`    | Não        | Autentica e retorna um token JWT            |
| GET    | `/api/auth/me`       | **Sim**    | Retorna os dados do usuário autenticado     |

Exemplo de login:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

A resposta contém `{ "user": {...}, "token": "..." }`. Use o token nas rotas
protegidas com o cabeçalho `Authorization: Bearer <token>`.

### Curiosidades (entidade de conteúdo)

| Método | Rota                       | Protegida? | Descrição                              |
|--------|-----------------------------|:----------:|-----------------------------------------|
| GET    | `/api/curiosidades`         | Não        | Lista todas, ordenadas por `ordem`       |
| GET    | `/api/curiosidades/:id`     | Não        | Retorna uma curiosidade específica       |
| POST   | `/api/curiosidades`         | **Sim**    | Cria uma nova curiosidade                |
| PUT    | `/api/curiosidades/:id`     | **Sim**    | Atualiza uma curiosidade existente       |
| DELETE | `/api/curiosidades/:id`     | **Sim**    | Remove uma curiosidade                   |

Corpo esperado (POST/PUT):

```json
{
  "titulo": "Curiosidade sobre o set",
  "conteudo": "Texto da curiosidade...",
  "imagem": "https://exemplo.com/imagem.jpg",
  "ordem": 0
}
```

## 6. Front-end

Abra `frontend/leatherface.html` diretamente no navegador (com o back-end rodando
em `http://localhost:3000`). A constante `API_BASE_URL`, no topo do `<script>`,
controla para onde o front-end aponta — ajuste-a se o back-end rodar em outro
host/porta.

O que mudou em relação à versão estática original:
- A seção **"Contador de Curiosidades"** não usa mais um array fixo no JavaScript:
  os dados são buscados via `fetch()` em `GET /api/curiosidades`.
- Nova seção **"🔒 Admin"** (item de menu no topo) com:
  - Formulário de login que autentica contra `POST /api/auth/login` e guarda o
    token JWT em `sessionStorage`.
  - Painel de CRUD (criar, editar, excluir) das curiosidades, disponível apenas
    após autenticação — toda chamada de escrita envia o cabeçalho
    `Authorization: Bearer <token>`.
- Se o token expirar ou for inválido, a API responde `401` e o front-end volta a
  exibir a tela de login.

## 7. Segurança e observações

- Senhas são armazenadas com hash (`bcryptjs`), nunca em texto puro.
- Tokens JWT são assinados com `JWT_SECRET` e expiram conforme `JWT_EXPIRES_IN`.
- CORS está habilitado na API para permitir que o `leatherface.html` (aberto
  localmente ou servido por outra origem) consuma os endpoints.
- Este é um projeto acadêmico/demonstrativo: troque `JWT_SECRET` e a senha do
  usuário `admin` antes de qualquer uso além do ambiente de estudo.
