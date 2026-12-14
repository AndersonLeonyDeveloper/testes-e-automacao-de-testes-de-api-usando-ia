const { enviar } = require('../helpers/api');
const { obterToken } = require('../helpers/auth');
const { validarContrato } = require('../helpers/contrato');

const OPERACAO = 'GET /purchases';

describe(`Compras - ${OPERACAO}`, function () {
  let token;

  before(async function () {
    token = await obterToken();
  });

  it('CT22 - 200: corpo segue o schema array de Purchase', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: '/purchases', token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 200 });
  });

  it('CT23 - 401: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: '/purchases' });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 401 });
  });
});
