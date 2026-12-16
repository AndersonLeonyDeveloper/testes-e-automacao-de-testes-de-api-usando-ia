# Compras API

[![Testes de API - Compras](https://github.com/AndersonLeonyDeveloper/testes-e-automacao-de-testes-de-api-usando-ia/actions/workflows/testes-api.yml/badge.svg?event=pull_request)](https://github.com/AndersonLeonyDeveloper/testes-e-automacao-de-testes-de-api-usando-ia/actions/workflows/testes-api.yml)

API REST em JavaScript (Node.js + Express) para controle de compras. Uma compra é uma lista de produtos e suas quantidades que o usuário paga para levar para casa.

A API oferece cadastro e login de usuários com autenticação **JWT**, consulta de produtos e realização de compras com controle de estoque. Os dados ficam em um **banco em memória** (nada para instalar) e são recriados com dados de teste a cada inicialização.

---

## Sumário

- [Tecnologias](#tecnologias)
- [Arquitetura em camadas](#arquitetura-em-camadas)
- [Como instalar e executar](#como-instalar-e-executar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Endpoints](#endpoints)
- [Regras de negócio](#regras-de-negócio)
- [Formato de erro](#formato-de-erro)
- [Dados de teste](#dados-de-teste)
- [Logs](#logs)
- [Testes automatizados](#testes-automatizados)
- [Integração contínua (GitHub Actions)](#integração-contínua-github-actions)
- [URLs importantes](#urls-importantes)
- [Notas finais](#notas-finais)

---

## Tecnologias

| Pacote | Uso |
| --- | --- |
| [express](https://expressjs.com/) 5 | Framework HTTP |
| [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) | Geração e validação dos tokens JWT |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Hash de senhas (JavaScript puro, sem compilação nativa) |
| [swagger-ui-express](https://github.com/scottie1984/swagger-ui-express) | Renderização da documentação Swagger |

O logger, o banco em memória e o restante foram escritos sem dependências extras.

## Arquitetura em camadas

```
compras/
├── package.json
├── README.md
├── logs/                      # criado automaticamente (app.log e error.log)
└── src/
    ├── server/                # SERVER: monta o app Express e sobe o servidor HTTP
    │   ├── app.js
    │   └── index.js
    ├── controllers/           # CONTROLLERS: registram rotas + verbos e chamam os services
    │   ├── healthController.js
    │   ├── userController.js
    │   ├── productController.js
    │   ├── purchaseController.js
    │   └── docsController.js
    ├── middlewares/           # MIDDLEWARES: contexto da requisição, logs HTTP, autenticação, erros
    │   ├── requestContext.js
    │   ├── requestLogger.js
    │   ├── authenticate.js
    │   ├── notFound.js
    │   └── errorHandler.js
    ├── services/              # SERVICES: regras de negócio
    │   ├── userService.js
    │   ├── tokenService.js
    │   ├── productService.js
    │   ├── purchaseService.js
    │   └── healthService.js
    ├── models/                # MODELS: entidades e validações
    │   ├── User.js
    │   ├── Product.js
    │   └── Purchase.js
    ├── repositories/          # REPOSITORIES: acesso ao banco em memória
    │   ├── userRepository.js
    │   ├── productRepository.js
    │   └── purchaseRepository.js
    ├── database/              # Banco em memória + dados de teste
    │   ├── memoryDatabase.js
    │   └── seeds.js
    ├── docs/
    │   └── swagger.json       # Especificação OpenAPI 3.0
    ├── config/
    │   └── index.js
    └── utils/
        ├── logger.js
        ├── AppError.js
        └── money.js
```

Fluxo de uma requisição:

```
Cliente → Server (app.js) → Middlewares → Controller → Service → Model (validação) → Repository → Banco em memória
```

As **rotas e verbos são registrados diretamente nos controllers** (cada controller cria seu `express.Router()` com caminhos completos). O `server/app.js` apenas acopla os controllers à aplicação.

## Como instalar e executar

> Tudo é instalado **localmente na pasta do projeto** (`node_modules/`). Não é necessário acesso de administrador nem instalação global de pacotes.

**Pré-requisito:** Node.js 18 ou superior (`node -v` para conferir).

> Se você não tem permissão para instalar o Node.js na máquina, baixe a versão em arquivo compactado (`.tar.gz` para macOS/Linux ou `.zip` para Windows) em <https://nodejs.org/en/download>, extraia em uma pasta do seu usuário e adicione a pasta `bin` ao `PATH` da sessão, por exemplo:
> `export PATH="$HOME/node/bin:$PATH"`

```bash
# 1. Entre na pasta do projeto
cd compras

# 2. Instale as dependências (local, em ./node_modules)
npm install

# 3. Suba a API
npm start

# (opcional) modo desenvolvimento: reinicia ao salvar arquivos
npm run dev
```

A API sobe em `http://localhost:3000`. Para usar outra porta:

```bash
PORT=3001 npm start
```

### Registro de pacotes (`.npmrc`)

O projeto tem um arquivo `compras/.npmrc` com a linha `registry=https://registry.npmjs.org/`. Ele define de onde o npm baixa os pacotes **só para esta pasta**, com prioridade sobre a configuração global da máquina.

- `registry.npmjs.org` é o **registro público oficial do npm**, o padrão de qualquer instalação do npm.
- Em máquinas corporativas, a configuração global costuma apontar para um registro interno da empresa, acessível só pela rede dela. Sem o `.npmrc`, o `package-lock.json` gravaria endereços desse registro interno, e quem não tem acesso a ele (outras pessoas, ou um servidor de CI como o GitHub Actions) não conseguiria instalar as dependências.
- Com o `.npmrc`, o `package-lock.json` aponta sempre para o registro público, e o `npm install` / `npm ci` funciona em qualquer máquina.

Se o `npm install` travar, confira a rede: ele precisa alcançar `https://registry.npmjs.org/` (em algumas redes corporativas, isso depende de estar ou não na VPN).

## Variáveis de ambiente

Todas são opcionais.

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `PORT` | `3000` | Porta HTTP |
| `JWT_SECRET` | `compras-api-segredo-local-de-desenvolvimento` | Segredo para assinar os tokens |
| `JWT_EXPIRES_IN` | `1h` | Validade do token (ex.: `30m`, `2h`, `1d`) |
| `LOG_LEVEL` | `debug` | Nível mínimo de log: `debug`, `info`, `warn`, `error` |
| `LOG_DIR` | `./logs` | Pasta dos arquivos de log |
| `LOG_CONSOLE` | `true` | `false` desliga os logs no console (arquivos continuam) |

## Endpoints

🔒 = exige header `Authorization: Bearer <token>`

| Método | Rota | Auth | Descrição | Sucesso |
| --- | --- | --- | --- | --- |
| GET | `/health` | — | Saúde da API e do banco em memória | 200 |
| POST | `/users/register` | — | Cadastro de usuário | 201 |
| POST | `/users/login` | — | Login; retorna o token JWT | 200 |
| GET | `/users/me` | 🔒 | Dados do usuário autenticado | 200 |
| GET | `/products` | 🔒 | Lista produtos (filtro opcional `?name=`) | 200 |
| GET | `/products/:id` | 🔒 | Detalhe de um produto | 200 |
| POST | `/purchases` | 🔒 | Realiza uma compra | 201 |
| GET | `/purchases` | 🔒 | Lista as compras do usuário autenticado | 200 |
| GET | `/purchases/:id` | 🔒 | Detalhe de uma compra do usuário autenticado | 200 |
| GET | `/api-docs` | — | Swagger UI | 200 |
| GET | `/api-docs.json` | — | Especificação OpenAPI em JSON | 200 |

### Exemplos

**Cadastro**

```bash
curl -X POST http://localhost:3000/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Diego Alves","email":"diego@compras.com","password":"Senha@123"}'
```

**Login**

```bash
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@compras.com","password":"Senha@123"}'
```

Resposta:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "type": "Bearer",
  "expiresIn": "1h",
  "user": { "id": 1, "name": "Ana Silva", "email": "ana@compras.com", "createdAt": "..." }
}
```

**Listar produtos**

```bash
curl http://localhost:3000/products -H "Authorization: Bearer <token>"
```

**Realizar compra**

```bash
curl -X POST http://localhost:3000/purchases \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"productId":1,"quantity":2},{"productId":3,"quantity":1}],"paymentMethod":"pix"}'
```

Resposta (201):

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    { "productId": 1, "productName": "Arroz Branco 5kg", "unitPrice": 27.9, "quantity": 2, "subtotal": 55.8 },
    { "productId": 3, "productName": "Café Torrado 500g", "unitPrice": 18.9, "quantity": 1, "subtotal": 18.9 }
  ],
  "total": 74.7,
  "paymentMethod": "pix",
  "status": "CONFIRMED",
  "createdAt": "..."
}
```

## Regras de negócio

**Usuário**
- `name`: obrigatório, mínimo 2 caracteres.
- `email`: obrigatório, formato válido, único (comparação sem diferenciar maiúsculas/minúsculas; é salvo em minúsculas).
- `password`: obrigatória, mínimo 6 caracteres; armazenada apenas como hash.
- Login com e-mail inexistente ou senha errada retorna a mesma mensagem (401), para não revelar quais e-mails existem.

**Compra**
- `items`: lista com ao menos 1 item; cada item tem `productId` (inteiro > 0) e `quantity` (inteiro de 1 a 100).
- O mesmo `productId` não pode se repetir na lista.
- `paymentMethod`: `pix`, `credit_card`, `debit_card` ou `boleto`.
- Produto inexistente → 404. Estoque insuficiente → 422.
- A compra é **atômica**: o estoque só é baixado se todos os itens forem válidos.
- Preço unitário é "congelado" na compra; `subtotal` e `total` são calculados pela API (2 casas decimais).
- Cada usuário só vê as próprias compras; a compra de outro usuário responde 404.

**Códigos de status usados:** 200, 201, 400, 401, 404, 409, 413, 422, 500, 503.

## Formato de erro

Todos os erros seguem o mesmo formato:

```json
{
  "error": {
    "status": 400,
    "message": "Dados de compra inválidos.",
    "requestId": "7b1f0c7e-1d1a-4b8f-9d61-1d2f4c1a9b10",
    "details": [
      { "field": "items[0].quantity", "message": "quantity deve ser um inteiro entre 1 e 100." }
    ]
  }
}
```

`details` aparece apenas quando há informações adicionais (erros de validação por campo, dados de estoque etc.). O `requestId` também volta no header `X-Request-Id` e serve para localizar a requisição nos logs.

## Dados de teste

Carregados automaticamente a cada inicialização (`src/database/seeds.js`).

### Usuários (senha de todos: `Senha@123`)

| id | Nome | E-mail |
| --- | --- | --- |
| 1 | Ana Silva | ana@compras.com |
| 2 | Bruno Souza | bruno@compras.com |
| 3 | Carla Lima | carla@compras.com |

### Produtos

| id | Nome | Preço | Estoque |
| --- | --- | --- | --- |
| 1 | Arroz Branco 5kg | 27.90 | 100 |
| 2 | Feijão Carioca 1kg | 8.49 | 150 |
| 3 | Café Torrado 500g | 18.90 | 80 |
| 4 | Leite Integral 1L | 5.29 | 200 |
| 5 | Açúcar Refinado 1kg | 4.99 | 120 |
| 6 | Azeite Extra Virgem 500ml | 39.90 | 40 |
| 7 | Detergente 500ml | 2.79 | 300 |
| 8 | Sabão em Pó 1,6kg | 21.50 | 60 |
| 9 | Papel Higiênico 12 rolos | 19.90 | 70 |
| 10 | Chocolate ao Leite 90g | 7.50 | **0** (sem estoque) |
| 11 | Biscoito Recheado 130g | 3.29 | **2** (estoque baixo) |

Os produtos 10 e 11 existem para facilitar testes de estoque insuficiente e de valor limite.

### Compras

| id | Usuário | Itens | Pagamento | Total |
| --- | --- | --- | --- | --- |
| 1 | Ana (1) | 2× Arroz, 1× Café | pix | 74.70 |
| 2 | Ana (1) | 6× Leite | credit_card | 31.74 |
| 3 | Bruno (2) | 1× Azeite, 3× Detergente, 1× Papel Higiênico | boleto | 68.17 |

A Carla (3) não tem compras, o que é útil para testar listagem vazia.

## Logs

Os logs são gerados **por camada** (`server`, `controller`, `middleware`, `service`, `model`, `repository`, `database`) e gravados em:

| Arquivo | Conteúdo |
| --- | --- |
| `logs/app.log` | Todos os eventos, em JSON (uma linha por evento) |
| `logs/error.log` | Apenas eventos de nível `error` |
| console | Versão legível dos mesmos eventos |

Exemplo de linha:

```json
{"timestamp":"2026-12-01T22:40:10.123Z","level":"warn","layer":"service","component":"PurchaseService","requestId":"254cd241-...","message":"Compra recusada: estoque insuficiente","meta":{"userId":1,"productId":10,"requested":1,"available":0}}
```

- Todo evento de uma mesma requisição carrega o mesmo `requestId`, em todas as camadas. Você pode enviar o seu próprio no header `X-Request-Id`.
- Campos sensíveis (`password`, `token`, `authorization`, `secret`, `passwordHash`) são substituídos por `[OCULTO]`.

Consultas úteis:

```bash
# Tudo o que aconteceu em uma requisição
grep '<requestId>' logs/app.log

# Somente a camada de serviço
grep '"layer":"service"' logs/app.log

# Avisos e erros
grep -E '"level":"(warn|error)"' logs/app.log
```

## Testes automatizados

A suíte em `test/` automatiza as 27 verificações de JSON Schema da API: uma por operação (verbo + endpoint) e status code documentado no Swagger. Cada teste envia a requisição e confere, com asserções do Chai:

- o status code esperado;
- o `Content-Type: application/json`;
- se o corpo da resposta segue o JSON Schema que o `src/docs/swagger.json` documenta para aquele status.

O CT02 (`GET /health` → 503) fica como **pendente**, porque esse status não pode ser provocado por requisição.

### Ferramentas

| Pacote | Uso |
| --- | --- |
| [mocha](https://mochajs.org/) | Escrita e execução dos testes |
| [chai](https://www.chaijs.com/) + [chai-json-schema](https://github.com/chaijs/chai-json-schema) | Asserções, incluindo `expect(body).to.be.jsonSchema(schema)` |
| [supertest](https://github.com/ladjs/supertest) | Envio das requisições HTTP |
| [dotenv](https://github.com/motdotla/dotenv) | Leitura das variáveis do `.env` |
| [mochawesome](https://github.com/adamgruber/mochawesome) | Relatório HTML |

### Estrutura

```
compras/
├── .env                         # ambiente e dados sensíveis (não versionado)
├── .env.example                 # modelo do .env
├── .mocharc.json                # configuração do Mocha e do Mochawesome
└── test/
    ├── fixtures/                # dados de teste em JSON
    │   ├── usuarios.json
    │   ├── produtos.json
    │   └── compras.json
    ├── helpers/                 # funções reutilizáveis
    │   ├── api.js               # enviar(): faz a requisição e guarda os dados para o relatório
    │   ├── auth.js              # obterToken(): login com cache do token
    │   ├── schema.js            # schemaDaResposta(): extrai e resolve o schema do Swagger
    │   ├── contrato.js          # validarContrato(): asserções de status, Content-Type e schema
    │   ├── dados.js             # emailUnico(): e-mails únicos para cadastros
    │   └── hooks.js             # confere o .env e se a API está de pé antes da suíte
    ├── health/health.test.js                 # CT01, CT02
    ├── usuarios/cadastro.test.js             # CT03 a CT05
    ├── usuarios/login.test.js                # CT06 a CT08
    ├── usuarios/me.test.js                   # CT09, CT10
    ├── produtos/listarProdutos.test.js       # CT11, CT12
    ├── produtos/buscarProduto.test.js        # CT13 a CT16
    ├── compras/realizarCompra.test.js        # CT17 a CT21
    ├── compras/listarCompras.test.js         # CT22, CT23
    └── compras/buscarCompra.test.js          # CT24 a CT27
```

### Como executar

1. Instale as dependências (inclui as de teste): `npm install`
2. Crie o `.env` a partir do modelo, se ainda não existir: `cp .env.example .env`
3. Em um terminal, suba a API: `npm start`
4. Em outro terminal, rode os testes:

| Comando | O que executa |
| --- | --- |
| `npm test` | Todos os testes, com relatório Mochawesome |
| `npm run test:health` | Só o módulo health |
| `npm run test:usuarios` | Só o módulo usuários |
| `npm run test:produtos` | Só o módulo produtos |
| `npm run test:compras` | Só o módulo compras |
| `npm run test:console` | Todos os testes, só com saída no terminal (sem relatório) |

### Variáveis do `.env`

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `BASE_URL` | URL da API testada | `http://localhost:3000` |
| `TEST_USER_EMAIL` | E-mail de um usuário de teste já cadastrado | `ana@compras.com` |
| `TEST_USER_PASSWORD` | Senha desse usuário | `Senha@123` |
| `NEW_USER_PASSWORD` | Senha usada nos cadastros feitos pelos testes | `Senha@123` |

### Relatório

O relatório HTML é gerado em `relatorios/mochawesome/relatorio-testes-api.html` (arquivo único, abre direto no navegador). Cada teste traz, como contexto, a requisição enviada (token mascarado), o JSON Schema esperado e o JSON recebido. A pasta não é versionada.

### Observações

- Os testes rodam contra a API em execução. Como o banco é em memória, cada execução cria 1 usuário novo e 1 compra da Ana (baixando 1 unidade do estoque do produto 5). Reinicie a API para voltar aos dados originais.
- Os testes dependem dos dados de teste da seção [Dados de teste](#dados-de-teste): produto 1 existente, produto 10 sem estoque e compra 1 pertencente à Ana.

## Integração contínua (GitHub Actions)

Todo pull request para a `main` executa automaticamente os testes automatizados da API no GitHub Actions, e o merge só é liberado quando eles passam. O selo no topo deste README mostra o resultado da execução mais recente.

**Arquivo do pipeline:** [`.github/workflows/testes-api.yml`](../.github/workflows/testes-api.yml), na raiz do repositório, com cada linha comentada.

**Guia completo:** o [Guia didático do pipeline](docs/guia-pipeline-github-actions.md) explica como ele foi construído, passo a passo, com as decisões tomadas, perguntas frequentes e pontos de atenção.

**Quando roda:** ao abrir um pull request para a `main`, a cada novo push na branch do PR e ao reabrir o PR.

**O que faz, em ordem:**

1. Clona o projeto.
2. Instala o Node.js 24 e as dependências com `npm ci`.
3. Inicia a API em segundo plano.
4. Consulta `GET /health` a cada 1 segundo, por até 60 segundos, até a API responder.
5. Executa os testes com `npm test`.
6. Publica o relatório Mochawesome como artifact, mesmo quando os testes falham, e mostra o log da API quando algo dá errado.

**O que impede o merge:** uma regra de proteção (ruleset) da `main` exige que a verificação **Testes automatizados da API** termine com sucesso e que toda mudança passe por pull request.

**Configuração necessária no repositório:** os Secrets `TEST_USER_PASSWORD`, `NEW_USER_PASSWORD` e `JWT_SECRET`, em *Settings → Secrets and variables → Actions*. A URL da API e o e-mail do usuário de teste ficam no próprio workflow.

**Onde ver o resultado:** na aba **Actions** do repositório, ou na caixa de verificações do pull request. O relatório fica para download em **Artifacts**, na página de cada execução. Senhas e tokens aparecem mascarados no relatório.

## URLs importantes

| Recurso | URL |
| --- | --- |
| API | http://localhost:3000 |
| Health check | http://localhost:3000/health |
| Swagger UI | http://localhost:3000/api-docs |
| OpenAPI (JSON) | http://localhost:3000/api-docs.json |

## Notas finais

- **Banco em memória:** tudo o que for criado (usuários, compras, baixas de estoque) se perde ao reiniciar a API. Isso é intencional: cada execução começa com os mesmos dados de teste.
- **Testes automatizados:** ver a seção [Testes automatizados](#testes-automatizados). `src/server/app.js` exporta `createApp()` e `src/database/memoryDatabase.js` exporta `reset()`, caso você queira rodar testes sem subir o servidor ou restaurar os dados entre cenários.
- **Swagger:** para chamar rotas protegidas, faça login, clique em **Authorize** e cole apenas o token (sem `Bearer`).
- **Segurança:** o `JWT_SECRET` padrão serve apenas para estudo local. Em qualquer outro ambiente, defina um segredo próprio.
