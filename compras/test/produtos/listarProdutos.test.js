const { enviar } = require('../helpers/api');
const { obterToken } = require('../helpers/auth');
const { validarContrato } = require('../helpers/contrato');

const OPERACAO = 'GET /products';

describe(`Produtos - ${OPERACAO}`, function () {
  let token;

  before(async function () {
    token = await obterToken();
  });

  it('CT11 - 200: corpo segue o schema array de Product', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: '/products', token });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 200 });
  });

  it('CT12 - 401: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: '/products' });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 401 });
  });
});
