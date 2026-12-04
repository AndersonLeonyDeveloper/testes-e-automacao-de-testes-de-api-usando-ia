---
name: "testar-json-schema-de-apis"
description: "Testa se as respostas de uma API REST seguem o JSON Schema do Swagger/OpenAPI, uma verificação por operação e status code, e gera relatório. Use com /testar-json-schema-de-apis --argumento=\"valor\"."
---

# Testar JSON Schema de APIs

Verifica se o corpo de cada resposta de uma API REST está em conformidade com o JSON Schema declarado no Swagger/OpenAPI e gera um relatório.

- **Operação** = verbo + endpoint (ex.: `POST /purchases`).
- **Variação** = operação + um status code documentado. Uma operação com 3 status codes gera 3 verificações.
- **JSON Schema** = o modelo do corpo da resposta documentado para aquele status code.

## Regras (sempre valem)

1. Execute **apenas** verificações de JSON Schema. Não aplique outras técnicas de teste (valor limite, partição, segurança, carga, exploratório etc.).
2. Cada variação documentada vira exatamente um teste. Não invente status codes que o Swagger não documenta.
3. Registre todos os testes **antes** de executar.
4. Não altere o código nem o Swagger do projeto. Problemas encontrados vão para o relatório.
5. Nunca exponha tokens no relatório: mascare como `<token do usuário X>`.

## 1. Ler os argumentos

Os argumentos chegam em `$ARGUMENTS`, no formato `--chave="valor"` (aspas opcionais quando o valor não tem espaços). Aceite as chaves sem diferenciar maiúsculas/minúsculas e ignore acentos.

| Argumento | Significado | Exemplo | Padrão sugerido |
| --- | --- | --- | --- |
| `--funcionalidade` | Funcionalidade primária da API (domínio principal) | `Compra` | — |
| `--swagger` | Caminho do arquivo Swagger/OpenAPI (JSON ou YAML) | `src/docs/swagger.json` | procurar `swagger.json`, `openapi.json`, `openapi.yaml` no projeto |
| `--url` | URL base do servidor já em execução | `http://localhost:3000` | `servers[0].url` do Swagger |
| `--dados-banco` | Entidades já cadastradas na base | `Produtos e Usuários` | — |
| `--dados-teste` | Arquivo com os dados de teste (credenciais, ids) | `README.md` | `README.md` |
| `--tipo-relatorio` | Formato do relatório: `HTML`, `Markdown` ou `JSON` | `HTML` | `HTML` |
| `--caminho-relatorio` | Caminho do arquivo do relatório | `relatorios/relatorio.html` | `relatorios/relatorio-json-schema.<ext>` |

Apelidos aceitos: `--funcionalidade-primaria`, `--caminho-swagger`, `--url-servidor`, `--dados-banco-de-dados`, `--arquivo-dados-teste`, `--relatorio`, `--caminho-da-pasta-do-relatorio`.

Se `--caminho-relatorio` apontar para uma pasta (termina em `/` ou não tem extensão), grave nela o arquivo `relatorio-json-schema.<ext>`. Se a extensão do arquivo não combinar com `--tipo-relatorio`, o tipo vence e a extensão é corrigida (avise o usuário).

## 2. Sessão interativa (argumentos faltando)

Se algum argumento não foi informado, **pergunte antes de qualquer outra ação**:

1. Antes de perguntar, investigue o projeto para sugerir respostas: procure o Swagger, leia `servers[0].url`, procure um README e veja se ele lista dados de teste.
2. Pergunte **somente** o que faltou, numa única rodada. Use a ferramenta de perguntas de múltipla escolha se estiver disponível (no máximo 4 perguntas por chamada; se faltarem mais, faça uma segunda chamada). Sem essa ferramenta, pergunte em texto, numerado.
3. Coloque a sugestão encontrada como primeira opção, marcada "(Recomendado)". O usuário sempre pode digitar outro valor.
4. Depois das respostas, mostre um resumo dos 7 valores que serão usados e siga em frente, sem pedir nova confirmação.
5. Se ninguém responder (execução agendada ou sem usuário presente), use as sugestões e o padrão sugerido da tabela, e diga no relatório quais valores foram assumidos.

## 3. Preparar

1. **Swagger:** leia o arquivo. Suporte OpenAPI 3.x (`components/schemas`, `components/responses`, `content.application/json.schema`) e Swagger 2.0 (`definitions`, `responses.<code>.schema`). Se não existir ou não for válido, pare e avise.
2. **Servidor:** faça uma requisição simples à URL (um endpoint de health, se houver, ou a raiz). Se a API não responder, pare e peça para o usuário subir a API. Não tente subir a API sozinho.
   - Se a API roda em `localhost` no computador do usuário e o seu shell não alcança esse endereço (ex.: sessão na nuvem), faça as requisições pelo navegador que roda no computador do usuário: abra a URL da API e execute `fetch()` na própria página (mesma origem, sem problema de CORS).
   - Confira se o Swagger servido pela API (ex.: `/api-docs.json`), quando existir, é igual ao arquivo informado. Se divergir, use o arquivo e registre a divergência.
3. **Dados de teste:** leia o arquivo de `--dados-teste` e extraia credenciais, ids existentes e entidades listadas em `--dados-banco` (ex.: um produto com estoque, um sem estoque, um usuário com compras).
4. **Autenticação:** identifique em `securitySchemes`/`security` quais operações exigem token e qual operação faz login. Obtenha um token válido com um usuário de teste.
5. **Funcionalidade primária:** use `--funcionalidade` para nomear o relatório ("Relatório de Conformidade de JSON Schema — API de <Funcionalidade>") e para entender o fluxo principal (ex.: para Compra, a operação que cria a compra e as que leem compras). Todas as operações do Swagger continuam no escopo.

## 4. Registrar os testes

Monte a matriz com uma linha por variação (`paths` × verbos × códigos em `responses`), numerada `CT01`, `CT02`... na ordem do Swagger. Para cada linha defina a requisição que provoca aquele status:

| Status | Como provocar |
| --- | --- |
| 2xx | Requisição válida com os dados de teste. Em criações, use dados únicos (ex.: e-mail com timestamp). |
| 400 | Corpo ou parâmetro inválido (campo obrigatório vazio, id não numérico). |
| 401 | Mesma requisição sem o header de autenticação (ou, no login, credenciais erradas). |
| 403 | Usuário autenticado sem permissão, se os dados de teste permitirem. |
| 404 | Id inexistente (ex.: 999999). |
| 409 | Duplicar um recurso existente (ex.: e-mail já cadastrado). |
| 422 | Violar a regra de negócio documentada (ex.: produto sem estoque). |
| 5xx ou outro impossível de provocar só com requisições | Marque **Não executado**, com o motivo. Não derrube nem altere o ambiente. |

Mostre essa lista ao usuário (tabela: CT, operação, status esperado, como será provocado) e execute em seguida.

## 5. Executar

- Execute os testes em sequência, guardando para cada um: método, URL, headers enviados (token mascarado), corpo enviado, status recebido, `Content-Type` e corpo recebido.
- Rode os testes que criam ou alteram dados depois dos que só leem dados que eles mudariam, ou ajuste as expectativas. Liste no relatório os dados criados ou alterados (efeitos colaterais).
- Se o status recebido for diferente do esperado, valide o corpo contra o schema do status **recebido** (se documentado) e registre a diferença como erro.

## 6. Validar o JSON Schema

Para cada teste executado:

1. Pegue o schema da resposta do status recebido (`responses.<code>`, seguindo `$ref` para `components/responses` e `components/schemas`).
2. Valide o corpo. Prefira o `ajv` (com `ajv-formats`) se já estiver instalado no projeto; não instale pacotes sem o usuário pedir. Sem `ajv`, use o validador de referência abaixo.
3. Verifique também: status recebido = esperado, status documentado, e `Content-Type: application/json` quando o schema é JSON.
4. Classifique: **Conforme** (nenhuma violação), **Não conforme** (alguma violação) ou **Não executado**.

Validador de referência (JavaScript, roda em Node ou no navegador). `spec` é o Swagger já lido:

```js
const deref = (spec, s) => { while (s && s.$ref) s = s.$ref.replace('#/', '').split('/').reduce((o, k) => o[k], spec); return s; };
const typeOf = v => v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v;
function validate(spec, schema, v, path = '$', errs = [], obs = []) {
  schema = deref(spec, schema); if (!schema) return { errs, obs };
  if (v === null && schema.nullable) return { errs, obs };
  if (schema.allOf) schema.allOf.forEach(s => validate(spec, s, v, path, errs, obs));
  for (const k of ['oneOf', 'anyOf']) if (schema[k]) {
    const n = schema[k].filter(s => validate(spec, s, v, path, [], []).errs.length === 0).length;
    if (k === 'oneOf' ? n !== 1 : n < 1) errs.push(`${path}: ${k} casou com ${n} opções`);
  }
  if (schema.type) {
    const t = typeOf(v);
    if (!(schema.type === t || (schema.type === 'number' && t === 'integer'))) { errs.push(`${path}: tipo esperado "${schema.type}", recebido "${t}"`); return { errs, obs }; }
  }
  if (schema.enum && !schema.enum.includes(v)) errs.push(`${path}: "${v}" fora do enum`);
  if (typeof v === 'string') {
    if (schema.format === 'date-time' && isNaN(Date.parse(v))) errs.push(`${path}: date-time inválido`);
    if (schema.format === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errs.push(`${path}: email inválido`);
    if (schema.pattern && !new RegExp(schema.pattern).test(v)) errs.push(`${path}: não casa com pattern`);
    if (schema.minLength != null && v.length < schema.minLength) errs.push(`${path}: menor que minLength`);
    if (schema.maxLength != null && v.length > schema.maxLength) errs.push(`${path}: maior que maxLength`);
  }
  if (typeof v === 'number') {
    if (schema.minimum != null && v < schema.minimum) errs.push(`${path}: menor que minimum`);
    if (schema.maximum != null && v > schema.maximum) errs.push(`${path}: maior que maximum`);
  }
  if (Array.isArray(v)) {
    if (schema.minItems != null && v.length < schema.minItems) errs.push(`${path}: menos itens que minItems`);
    if (schema.maxItems != null && v.length > schema.maxItems) errs.push(`${path}: mais itens que maxItems`);
    if (schema.items) v.forEach((x, i) => validate(spec, schema.items, x, `${path}[${i}]`, errs, obs));
  } else if (v && typeof v === 'object' && schema.properties) {
    (schema.required || []).forEach(k => { if (!(k in v)) errs.push(`${path}.${k}: obrigatório ausente`); });
    for (const [k, val] of Object.entries(v)) {
      if (schema.properties[k]) validate(spec, schema.properties[k], val, `${path}.${k}`, errs, obs);
      else if (schema.additionalProperties === false) errs.push(`${path}.${k}: propriedade não permitida`);
      else obs.push(`${path}.${k}: presente mas não declarado no schema`);
    }
  }
  return { errs, obs };
}
```

## 7. Identificar possíveis erros

Além das violações encontradas nas respostas, analise os schemas usados e registre o que enfraquece a verificação. Classifique cada item como Alta, Média ou Baixa e sugira a correção:

- Schemas de resposta sem `required` (um corpo vazio `{}` passaria). Normalmente Alta.
- `additionalProperties` não restringido (campos extras ou vazados passariam).
- Campos com conjunto fechado de valores sem `enum`; objetos genéricos (`{"type":"object"}`) sem propriedades.
- Status code documentado que não pôde ser provocado, ou resposta documentada sem schema.
- Campos presentes na resposta e ausentes no schema (e o contrário).

Status codes que a API devolve mas o Swagger não documenta podem ser citados em uma linha, como registro fora do escopo.

## 8. Gerar o relatório

Crie as pastas do caminho se não existirem e grave o relatório no formato pedido. Conteúdo obrigatório, nesta ordem:

1. **Título** com a funcionalidade primária, data/hora da execução e valores dos 7 argumentos usados (indicando os assumidos).
2. **Resumo:** total de variações, conformes, não conformes, não executadas; URL; Swagger; usuário autenticado; efeitos colaterais na base.
3. **Testes registrados:** tabela CT, operação, status esperado, status recebido, schema esperado, resultado.
4. **Possíveis erros identificados:** tabela #, severidade, onde, problema, impacto, correção sugerida.
5. **Detalhe por teste**, agrupado por operação, com 4 partes em cada teste:
   1. A requisição enviada (método, URL, headers, corpo).
   2. O JSON Schema esperado, com `$ref` resolvidos e `example` omitido. Um schema repetido pode ser mostrado por completo na primeira vez e referenciado depois ("idêntico ao do CT04").
   3. O JSON recebido no corpo da resposta, formatado.
   4. Os possíveis erros daquele teste (ou "nenhum").

Regras por formato:

- **HTML:** um único arquivo autocontido (CSS embutido, sem dependências externas), legível impresso. Resultado com cor e texto (Conforme / Não conforme / Não executado), JSON em `<pre>` com escape de HTML, um índice com links para cada CT e cada teste em `<details>` aberto por padrão quando não conforme.
- **Markdown:** títulos `##`/`###`/`####`, tabelas em pipe, JSON em blocos ```` ```json ````.
- **JSON:** objeto com `metadados`, `resumo`, `testes` (array com `id`, `operacao`, `statusEsperado`, `statusRecebido`, `requisicao`, `schemaEsperado`, `respostaRecebida`, `resultado`, `erros`) e `possiveisErros`.

Depois de gravar, abra ou leia o arquivo para conferir se está completo (todas as variações presentes, JSON válido, HTML abrindo).

## 9. Responder ao usuário

Em poucas linhas: quantas variações foram conformes, não conformes e não executadas; o achado mais importante; onde o relatório foi salvo; e os dados que os testes criaram ou alteraram na base.