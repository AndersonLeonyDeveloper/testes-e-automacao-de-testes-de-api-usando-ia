const { enviar } = require('../helpers/api');
const { validarContrato } = require('../helpers/contrato');
const usuarios = require('../fixtures/usuarios.json');

const OPERACAO = 'POST /users/login';

describe(`Usuários - ${OPERACAO}`, function () {
  it('CT06 - 200: corpo segue o schema LoginResponse', async function () {
    const resposta = await enviar({
      metodo: 'POST',
      rota: '/users/login',
      corpo: { email: process.env.TEST_USER_EMAIL, password: process.env.TEST_USER_PASSWORD },
    });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 200 });
  });

  it('CT07 - 400: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'POST', rota: '/users/login', corpo: usuarios.loginVazio });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 400 });
  });

  it('CT08 - 401: corpo segue o schema Error', async function () {
    const resposta = await enviar({
      metodo: 'POST',
      rota: '/users/login',
      corpo: { email: process.env.TEST_USER_EMAIL, password: usuarios.senhaIncorreta },
    });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 401 });
  });
});
