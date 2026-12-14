const { enviar } = require('../helpers/api');
const { validarContrato } = require('../helpers/contrato');
const { emailUnico } = require('../helpers/dados');
const usuarios = require('../fixtures/usuarios.json');

const OPERACAO = 'POST /users/register';

describe(`Usuários - ${OPERACAO}`, function () {
  it('CT03 - 201: corpo segue o schema User', async function () {
    const { name, emailPrefixo, emailDominio } = usuarios.cadastroValido;
    const resposta = await enviar({
      metodo: 'POST',
      rota: '/users/register',
      corpo: { name, email: emailUnico(emailPrefixo, emailDominio), password: process.env.NEW_USER_PASSWORD },
    });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 201 });
  });

  it('CT04 - 400: corpo segue o schema Error', async function () {
    const resposta = await enviar({ metodo: 'POST', rota: '/users/register', corpo: usuarios.cadastroInvalido });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 400 });
  });

  it('CT05 - 409: corpo segue o schema Error', async function () {
    const resposta = await enviar({
      metodo: 'POST',
      rota: '/users/register',
      corpo: {
        name: usuarios.cadastroDuplicado.name,
        email: process.env.TEST_USER_EMAIL,
        password: process.env.NEW_USER_PASSWORD,
      },
    });

    validarContrato(this, resposta, { operacao: OPERACAO, status: 409 });
  });
});
