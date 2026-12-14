const { enviar } = require('../helpers/api');
const { obterToken } = require('../helpers/auth');
const { validarContrato } = require('../helpers/contrato');

const OPERACAO = 'GET /users/me';

describe(`Usuários - ${OPERACAO}`, function () {
  let token;

  before(async function () {
    token = await obterToken();
  });

  it('CT09 - 200: corpo segue o schema User', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: '/users/me', token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 200 });
  });

  it('CT10 - 401: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: '/users/me' });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 401 });
  });
});
