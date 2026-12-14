const { enviar } = require('../helpers/api');
const { obterToken } = require('../helpers/auth');
const { validarContrato } = require('../helpers/contrato');
const compras = require('../fixtures/compras.json');

const OPERACAO = 'GET /purchases/{id}';

describe(`Compras - ${OPERACAO}`, function () {
  let token;

  before(async function () {
    token = await obterToken();
  });

  it('CT24 - 200: corpo segue o schema Purchase', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/purchases/${compras.idCompraDoUsuario}`, token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 200 });
  });

  it('CT25 - 400: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/purchases/${compras.idInvalido}`, token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 400 });
  });

  it('CT26 - 401: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/purchases/${compras.idCompraDoUsuario}` });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 401 });
  });

  it('CT27 - 404: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/purchases/${compras.idCompraInexistente}`, token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 404 });
  });
});
