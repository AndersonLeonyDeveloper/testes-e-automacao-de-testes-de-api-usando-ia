# Guia didático: pipeline de testes de API com GitHub Actions

Este guia explica, passo a passo, como foi construído o pipeline que executa os testes automatizados da Compras API no GitHub Actions: as decisões tomadas, os problemas encontrados no caminho e como cada um foi resolvido.

## Sumário

- [Resumo](#resumo)
- [Como funciona](#como-funciona)
- [Passo a passo](#passo-a-passo)
- [O arquivo do workflow](#o-arquivo-do-workflow)
- [Perguntas frequentes](#perguntas-frequentes)
- [Pontos de atenção](#pontos-de-atenção)

## Resumo

A API tem um pipeline no GitHub Actions que roda os 27 testes automatizados a cada pull request para a `main`, e o merge só é liberado quando o pipeline termina verde. A cada execução, ele também publica um relatório Mochawesome, com senhas e tokens mascarados.

| O que | Onde está |
| --- | --- |
| Projeto da API | pasta `compras/` (Express + Mocha + Chai + Mochawesome) |
| Arquivo do pipeline | [`.github/workflows/testes-api.yml`](../../.github/workflows/testes-api.yml), na raiz do repositório |
| Quando roda | Pull request para a `main`: aberto, atualizado com commits novos ou reaberto |
| O que bloqueia o merge | Regra de proteção (ruleset) da `main` exigindo a verificação **Testes automatizados da API** |
| Senhas e chave JWT | Secrets do repositório: `TEST_USER_PASSWORD`, `NEW_USER_PASSWORD`, `JWT_SECRET` |
| Resultado dos testes | 26 passando, 1 pendente (CT02, um 503 que não pode ser provocado por requisição), 0 falhas |

## Como funciona

```mermaid
flowchart TD
    A[Push na branch] -->|abre o PR| B[Pull request para a main]
    B -->|dispara| C

    subgraph C[Pipeline: máquina nova do GitHub]
        direction LR
        S1[1. Clonar o projeto] --> S2[2. Instalar dependências]
        S2 --> S3[3. Iniciar a API]
        S3 --> S4[4. /health a cada 1 s]
        S4 --> S5[5. Executar os testes]
    end

    C --> D{Testes passaram?}
    D -->|sim| E[Merge liberado]
    D -->|não| F[Merge bloqueado]
    F -.->|corrigir e enviar novo push| G([O pipeline roda de novo])
    C -.->|sempre| R[(Relatório publicado como artifact)]
```

Cada push numa branch com pull request aberto para a `main` dispara o pipeline numa máquina nova. Se os testes falham, a regra de proteção bloqueia o merge até um novo push deixar tudo verde. O relatório é publicado em qualquer caso.

## Passo a passo

O pipeline só automatiza o que já se faz no terminal: subir a API e rodar `npm test`. Quase todo o trabalho foi preparar o projeto para rodar numa máquina diferente da de quem desenvolve.

### 1. Ponto de partida: testes rodando localmente

A suíte fica em `compras/test/`: Mocha para executar, Chai para as asserções, dados em JSON (`test/fixtures/`), funções reutilizáveis em `test/helpers/` e configurações no `.env`. Com a API no ar, `npm test` roda os 27 testes e gera o relatório Mochawesome. Se não funciona localmente, não vai funcionar no pipeline.

### 2. Entender o fluxo antes de escrever o arquivo

O pipeline tem 5 etapas: **clonar o projeto, instalar as dependências, iniciar a API, conferir se ela está de pé e executar os testes**. Por baixo dos panos, o GitHub ainda cria uma máquina nova (o *runner*) antes de tudo e a destrói no fim. Por isso nada da máquina local existe lá: nem `node_modules`, nem `.env`.

### 3. Deixar o `package-lock.json` instalável em qualquer máquina

O `npm ci`, usado no pipeline, instala exatamente o que está no `package-lock.json`. Dois problemas impediam isso:

- **Faltavam as dependências de teste.** O lock era anterior ao Mocha, Chai e Mochawesome, e o `npm ci` falha quando o lock não bate com o `package.json`.
- **Os pacotes apontavam para um registro privado.** A máquina em que o lock foi gerado usava um registro de pacotes interno, que a máquina do GitHub não consegue acessar.

A correção:

1. Criar `compras/.npmrc` com `registry=https://registry.npmjs.org/`. Ele vale só para essa pasta e tem prioridade sobre a configuração global da máquina.
2. Apagar o `package-lock.json` e a pasta `node_modules`, que guarda uma cópia oculta do lock com os mesmos endereços.
3. Rodar `npm install`. O lock novo saiu com 205 pacotes, todos do registro público.

### 4. Liberar a pasta `.github` no Git

O `.gitignore` da raiz começa com `/*`, que ignora tudo na raiz menos o que for liberado com `!`. Sem a linha `!/.github/`, o arquivo do pipeline nunca iria para o GitHub, e nada rodaria. Nenhuma mensagem de erro avisaria.

### 5. Criar o workflow

O arquivo `.github/workflows/testes-api.yml` segue estas regras:

- gatilho em pull requests para a `main` (aberto, atualizado ou reaberto);
- os 5 passos na ordem acima;
- health check consultando `/health` **a cada 1 segundo**, com limite de 60 tentativas;
- falha do pipeline quando algum teste falha, porque o `npm test` termina com erro.

### 6. Criar os Secrets

O `.env` não vai para o GitHub. As senhas e a chave JWT foram cadastradas em *Settings → Secrets and variables → Actions*, e o workflow as lê com `${{ secrets.NOME }}`. A URL e o e-mail do usuário de teste ficam escritos no próprio arquivo, porque não são segredo.

### 7. Proteger a `main` (ruleset)

O pipeline falhar só marca o pull request com um X vermelho. Quem **impede o merge** é uma regra criada em *Settings → Rules → Rulesets*:

| Campo | Valor |
| --- | --- |
| Enforcement status | **Active** |
| Bypass list | Vazia (ninguém pula a regra) |
| Target branches | Branch padrão (`main`) |
| Restrict deletions / Block force pushes | Marcadas |
| Require a pull request before merging | Marcada, com **0** aprovações exigidas |
| Require status checks to pass | Marcada, com **Testes automatizados da API**, origem **GitHub Actions** |

Com 0 aprovações, quem trabalha sozinho no repositório não fica travado esperando revisão, já que o GitHub não deixa o autor aprovar o próprio pull request. A partir daqui, nenhum commit vai direto para a `main`: tudo passa por branch e pull request.

### 8. Publicar o relatório e o log da API

Dois passos foram acrescentados no fim do workflow:

- **Publicar o relatório Mochawesome** como *artifact*, com `if: always()`, para rodar mesmo quando os testes falham;
- **Mostrar o log da API** quando algo falhar, com `if: failure()`.

O caminho do relatório é `compras/relatorios/mochawesome`, porque o projeto está numa subpasta. Ele fica para download em **Actions → execução → Artifacts**.

### 9. Revisar o relatório e evitar vazamento de dados

Ao abrir o primeiro relatório publicado, a senha de teste aparecia em 3 requisições, e um token JWT real aparecia na resposta do login. O GitHub esconde os Secrets nos **logs**, mas não no conteúdo dos **artifacts**. Um helper novo, `test/helpers/mascarar.js`, passou a trocar `password` e `token` por `<valor mascarado>` só no relatório. Os testes continuam validando os dados reais.

### 10. Documentar o workflow

Cada linha do `.yml` ganhou um comentário explicando o que é e para que serve. A estrutura do arquivo foi comparada antes e depois, e o comportamento do pipeline não mudou.

## O arquivo do workflow

O arquivo completo, com um comentário em cada linha, está em [`.github/workflows/testes-api.yml`](../../.github/workflows/testes-api.yml). Os comentários (linhas com `#`) são ignorados pelo GitHub, inclusive dentro do bloco `run: |`, onde viram comentários do bash.

O trecho central é o health check, que espera a API responder antes de rodar os testes:

```bash
for tentativa in $(seq 1 60); do
  if curl -sf "$BASE_URL/health" > /dev/null; then
    echo "API de pé na tentativa $tentativa"
    exit 0
  fi
  echo "Tentativa $tentativa/60: API ainda não respondeu"
  sleep 1
done
echo "A API não ficou de pé em 60 s. Log da API:"
cat api.log
exit 1
```

## Perguntas frequentes

### Entendendo o pipeline

**O fluxo (clonar, instalar, iniciar, health, testar) é o que acontece de verdade?**  
Sim. Em volta dele, o GitHub ainda cria uma máquina nova no início, instala o Node.js e, no fim, publica o relatório e destrói a máquina.

**O que é o "laço" do health check? Dá para configurar?**  
É um pequeno script bash dentro do passo 4: chama o `/health`, espera e tenta de novo, até um limite. Tudo se configura no próprio texto do passo: o endereço, o intervalo (`sleep 1`) e o número de tentativas (`seq 1 60`). O GitHub não tem um recurso pronto para isso.

**Onde ficam os passos? O GitHub reconhece algum arquivo?**  
Em qualquer arquivo `.yml` dentro de `.github/workflows/`, **na raiz do repositório**. O nome do arquivo é livre, e cada arquivo é um workflow.

**O que é `actions/checkout@v6`? Por que v6 e não v4?**  
`actions/checkout` é o repositório de uma action oficial do GitHub, e `@v6` é a versão principal (uma tag do Git). A v6 é a mais recente: o GitHub Actions trocou o Node 20 pelo Node 24 para rodar as actions, e as versões antigas geram avisos. `@latest` não existe.

**Um push na branch já roda o pipeline?**  
Não. O gatilho escuta só pull requests para a `main`. O pipeline roda quando o PR é aberto e a cada novo push na branch com o PR aberto.

**Onde vejo o pipeline rodando?**  
Na aba **Actions** do repositório, ou na caixa de verificações no fim da página do PR (link **Details**). O relatório fica em **Artifacts**, no resumo da execução.

### Segredos e configuração

**Onde ficam os Secrets? Eles fazem o papel do `.env`?**  
Em *Settings → Secrets and variables → Actions*, criptografados no GitHub, fora do código. Sim: o `.env` guarda os valores na máquina local, e os Secrets guardam para a máquina do pipeline. Depois de salvos, ninguém vê o valor, e nos logs aparecem como `***`.

**O `JWT_SECRET` pode ser qualquer texto?**  
Funciona com qualquer texto, porque a API assina e confere os tokens com a mesma chave. Mesmo assim, o recomendado é um valor longo e aleatório, como o gerado por `openssl rand -base64 32`.

**A senha do Secret precisa ser a do usuário de teste?**  
O `TEST_USER_PASSWORD` precisa: ele e o `TEST_USER_EMAIL` formam o login dos testes, e a senha certa é a que a API cria para esse usuário nos dados de teste. O `NEW_USER_PASSWORD` pode ser qualquer senha válida, porque só é usado para cadastrar usuários novos.

**Para testar com outro usuário, é preciso outro pipeline?**  
Não. Basta trocar o e-mail no `.yml` e o valor do Secret. Para vários usuários na mesma execução, existe a `matrix`. Antes, confira os dados de teste: o CT24 busca a compra 1, que pertence à usuária padrão.

**É melhor `${{ vars.TEST_USER_EMAIL }}` ou o e-mail escrito direto?**  
Aqui, escrito direto. Segredo vai em Secrets; o que muda por ambiente vai em Variables; o que faz parte do código fica no arquivo, versionado e revisado no PR. O usuário de teste nasce no próprio código da API.

### npm e dependências

**Por que o `npm install` pode ficar carregando para sempre?**  
Quando o npm da máquina aponta para um registro de pacotes inacessível pela rede atual, ele espera sem responder. `npm config get registry` mostra o registro em uso, e `npm ping` confirma se ele responde.

**É normal usar o `registry.npmjs.org`?**  
Sim. É o registro público oficial e o padrão do npm. O motivo de fixá-lo em `compras/.npmrc` está no README, na seção "Registro de pacotes".

### GitHub no dia a dia

**Como manter a cópia local em dia depois de um merge?**  
`git checkout main` e `git pull`. As mudanças entram na `main` pelo GitHub, através dos pull requests.

**Como nomear branch, commit e PR?**  
Branch no formato `tipo/descricao-curta`, por exemplo `ci/relatorio-e-log-da-api`. Commit no formato `tipo: descrição` (`ci:`, `fix:`, `docs:`, `test:`). Com um único commit, o PR costuma usar o mesmo título dele.

**Por que publicar o relatório e o log da API no pipeline?**  
O relatório vira um arquivo para download, que mostra qual teste falhou e o que a API respondeu. O log mostra o motivo de uma falha da própria API. Como o projeto está numa subpasta, o caminho precisa do prefixo `compras/`.

## Pontos de atenção

Os cuidados que fizeram o pipeline funcionar de verdade, começando pelos que impediriam o pipeline de rodar.

| # | Ponto | O que foi feito | Sem isso... |
| --- | --- | --- | --- |
| 1 | `package-lock.json` desatualizado | Lock refeito com `npm install`, incluindo as dependências de teste | O `npm ci` falha logo no passo 2 |
| 2 | Registro de pacotes privado no lock | `compras/.npmrc` apontando para o registro público; lock e `node_modules` refeitos | A máquina do GitHub não consegue baixar os pacotes |
| 3 | Regra `/*` no `.gitignore` da raiz | Exceção `!/.github/` | O workflow nunca vai para o GitHub, e nada roda, sem nenhum aviso |
| 4 | Projeto numa subpasta | `working-directory: compras`, `cache-dependency-path: compras/...` e `path: compras/...` | Os comandos rodam na raiz, onde não existe `package.json` |
| 5 | `working-directory` não vale para passos `uses` | Caminhos dos artifacts escritos com o prefixo `compras/` | O relatório não é encontrado |
| 6 | API iniciada em segundo plano | `npm start > api.log 2>&1 &` | O passo 3 fica parado para sempre, esperando o servidor terminar |
| 7 | Health check com limite | 60 tentativas de 1 s; ao esgotar, mostra o `api.log` e falha | Uma API que não sobe prende o pipeline até o timeout, sem explicar o motivo |
| 8 | `timeout-minutes: 10` | Limite para o job inteiro | Um job travado pode rodar por até 6 horas |
| 9 | Senhas fora do código | Secrets do repositório, lidos com `${{ secrets.NOME }}` | Senhas versionadas no Git, visíveis para qualquer pessoa |
| 10 | Falhar não é o mesmo que bloquear | Ruleset na `main` com a verificação obrigatória, origem GitHub Actions, bypass vazio | O PR fica vermelho, mas o merge continua liberado |
| 11 | Aprovações exigidas | Mantidas em 0 | Quem trabalha sozinho fica travado: o GitHub não deixa o autor aprovar o próprio PR |
| 12 | Nome do job = nome da verificação | Aviso deixado no `.yml` | Renomear o job trava todos os merges, esperando uma verificação que não existe mais |
| 13 | Relatório mesmo com falha | `if: always()` no relatório, `if: failure()` no log da API | Justo quando os testes falham, não há relatório para investigar |
| 14 | Artifacts não escondem Secrets | `mascarar.js` troca `password` e `token` no relatório | Senha e token JWT ficam disponíveis para download |
| 15 | Versões das actions | `checkout`, `setup-node` e `upload-artifact` na v6, com Node 24 | Avisos de Node 20 obsoleto em toda execução |
| 16 | `npm ci` em vez de `npm install` | Instala exatamente o que está no lock | O pipeline pode testar versões diferentes das usadas no desenvolvimento |

Antes de chegar à `main`, cada mudança foi validada: a suíte rodou localmente com as bibliotecas reais, o relatório foi conferido em busca de senhas e tokens, e cada pull request passou pelo próprio pipeline.
