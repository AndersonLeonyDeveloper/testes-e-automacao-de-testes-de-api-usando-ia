const { enviar } = require('../helpers/api');
const { obterToken } = require('../helpers/auth');
const { validarContrato } = require('../helpers/contrato');
const compras = require('../fixtures/compras.json');

const OPERACAO = 'POST /purchases';

describe(`Compras - ${OPERACAO}`, function () {
  let token;

  before(async function () {
    token = await obterToken();
  });

  it('CT17 - 201: corpo segue o schema Purchase', async function () {
    const resposta = await enviar({ metodo: 'POST', rota: '/purchases', token, corpo: compras.compraValida });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 201 });
  });

  it('CT18 - 400: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'POST', rota: '/purchases', token, corpo: compras.compraSemItens });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 400 });
  });

  it('CT19 - 401: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'POST', rota: '/purchases', corpo: compras.compraValida });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 401 });
  });

  it('CT20 - 404: corpo segue o schema Error', async function () {
    const resposta = await enviar({
      metodo: 'POST',
      rota: '/purchases',
      token,
      corpo: compras.compraProdutoInexistente,
    });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 404 });
  });

  it('CT21 - 422: corpo segue o schema Error', async function () {
    const resposta = await enviar({
      metodo: 'POST',
      rota: '/purchases',
      token,
      corpo: compras.compraProdutoSemEstoque,
    });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 422 });
  });
});
