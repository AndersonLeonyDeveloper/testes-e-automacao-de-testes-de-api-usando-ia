const supertest = require('supertest');

const BASE_URL = process.env.BASE_URL;

/**
 * Envia uma requisição para a API e guarda, na própria resposta, a
 * descrição da requisição (usada no relatório Mochawesome).
 *
 * @param {object} opcoes
 * @param {'GET'|'POST'|'PUT'|'PATCH'|'DELETE'} opcoes.metodo
 * @param {string} opcoes.rota   rota real, ex.: '/products/1'
 * @param {string} [opcoes.token] token JWT (enviado como Bearer)
 * @param {object} [opcoes.corpo] corpo JSON da requisição
 */
async function enviar({ metodo, rota, token, corpo }) {
  let requisicao = supertest(BASE_URL)[metodo.toLowerCase()](rota);
  const headers = {};

  if (token) {
    requisicao = requisicao.set('Authorization', `Bearer ${token}`);
    headers.Authorization = 'Bearer <token mascarado>';
  }
  if (corpo !== undefined) {
    requisicao = requisicao.send(corpo);
    headers['Content-Type'] = 'application/json';
  }

  const resposta = await requisicao;
  resposta.requisicao = { metodo, url: `${BASE_URL}${rota}`, headers, corpo: corpo ?? null };
  return resposta;
}

module.exports = { enviar, BASE_URL };
