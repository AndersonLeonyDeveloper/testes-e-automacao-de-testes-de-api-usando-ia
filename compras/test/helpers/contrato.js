const chai = require('chai');
const addContext = require('mochawesome/addContext');
const { schemaDaResposta } = require('./schema');
const { mascarar } = require('./mascarar');

chai.use(require('chai-json-schema'));
const { expect } = chai;

/**
 * Valida se a resposta está em conformidade com o contrato do Swagger:
 *  - status code esperado;
 *  - Content-Type JSON;
 *  - corpo em conformidade com o JSON Schema documentado para o status.
 *
 * Também anexa ao relatório Mochawesome a requisição enviada, o JSON Schema
 * esperado e o JSON recebido, com senhas e tokens mascarados.
 *
 * @param {Mocha.Context} contexto o "this" do teste (use function(), não arrow)
 * @param {object} resposta resposta devolvida por enviar()
 * @param {object} esperado
 * @param {string} esperado.operacao ex.: 'POST /purchases'
 * @param {number} esperado.status   ex.: 201
 */
function validarContrato(contexto, resposta, { operacao, status }) {
  const schema = schemaDaResposta(operacao, status);

  addContext(contexto, { title: '1) Requisição enviada', value: resposta.requisicao });
  addContext(contexto, { title: `2) JSON Schema esperado (${operacao} → ${status})`, value: schema });
  // No relatório vai uma cópia mascarada (ex.: token do login); as asserções usam o corpo real
  addContext(contexto, { title: `3) JSON recebido (status ${resposta.status})`, value: mascarar(resposta.body) });

  expect(resposta.status, 'status code').to.equal(status);
  expect(resposta.headers['content-type'], 'Content-Type').to.match(/application\/json/);
  expect(resposta.body).to.be.jsonSchema(schema);
}

module.exports = { validarContrato, expect };
