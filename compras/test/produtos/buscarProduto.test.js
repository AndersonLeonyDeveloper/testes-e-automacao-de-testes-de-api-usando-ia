const { enviar } = require('../helpers/api');
const { obterToken } = require('../helpers/auth');
const { validarContrato } = require('../helpers/contrato');
const produtos = require('../fixtures/produtos.json');

const OPERACAO = 'GET /products/{id}';

describe(`Produtos - ${OPERACAO}`, function () {
  let token;

  before(async function () {
    token = await obterToken();
  });

  it('CT13 - 200: corpo segue o schema Product', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/products/${produtos.idExistente}`, token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 200 });
  });

  it('CT14 - 400: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/products/${produtos.idInvalido}`, token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 400 });
  });

  it('CT15 - 401: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/products/${produtos.idExistente}` });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 401 });
  });

  it('CT16 - 404: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: `/products/${produtos.idInexistente}`, token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 404 });
  });
});
