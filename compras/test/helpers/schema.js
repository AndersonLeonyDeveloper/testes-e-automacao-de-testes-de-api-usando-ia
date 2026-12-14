const path = require('path');

const swagger = require(path.resolve(__dirname, '..', '..', 'src', 'docs', 'swagger.json'));

/** Segue um "$ref" interno, ex.: '#/components/schemas/User'. */
function seguirRef(ref) {
  return ref
    .replace(/^#\//, '')
    .split('/')
    .reduce((objeto, chave) => objeto[chave], swagger);
}

/**
 * Devolve uma cópia do schema com todos os "$ref" resolvidos e sem os campos
 * "example", pronta para ser usada pelo chai-json-schema.
 */
function resolver(schema) {
  if (Array.isArray(schema)) return schema.map(resolver);
  if (!schema || typeof schema !== 'object') return schema;
  if (schema.$ref) return resolver(seguirRef(schema.$ref));

  const resultado = {};
  for (const [chave, valor] of Object.entries(schema)) {
    if (chave === 'example') continue;
    resultado[chave] = resolver(valor);
  }
  return resultado;
}

/**
 * Busca no Swagger o JSON Schema da resposta de uma operação para um status.
 *
 * @param {string} operacao ex.: 'GET /products/{id}' (rota como está no Swagger)
 * @param {number} status   ex.: 404
 */
function schemaDaResposta(operacao, status) {
  const [metodo, rota] = operacao.split(' ');
  const definicao = swagger.paths[rota]?.[metodo.toLowerCase()];
  if (!definicao) throw new Error(`Operação ${operacao} não existe no Swagger.`);

  let resposta = definicao.responses[String(status)];
  if (!resposta) throw new Error(`Status ${status} não documentado para ${operacao} no Swagger.`);
  if (resposta.$ref) resposta = seguirRef(resposta.$ref);

  const schema = resposta.content?.['application/json']?.schema;
  if (!schema) throw new Error(`Resposta ${status} de ${operacao} não tem schema application/json.`);
  return resolver(schema);
}

module.exports = { schemaDaResposta };
