const { enviar } = require('./api');

const tokensEmCache = new Map();

/**
 * Faz login na API e devolve o token JWT.
 * Sem parâmetros, usa o usuário de teste definido no .env.
 * O token fica em cache por e-mail para não repetir o login a cada teste.
 */
async function obterToken(
  email = process.env.TEST_USER_EMAIL,
  senha = process.env.TEST_USER_PASSWORD,
) {
  if (tokensEmCache.has(email)) return tokensEmCache.get(email);

  const resposta = await enviar({
    metodo: 'POST',
    rota: '/users/login',
    corpo: { email, password: senha },
  });

  if (resposta.status !== 200 || !resposta.body.token) {
    throw new Error(
      `Falha no login de ${email}: status ${resposta.status} - ${JSON.stringify(resposta.body)}. ` +
        'Confira TEST_USER_EMAIL e TEST_USER_PASSWORD no .env.',
    );
  }

  tokensEmCache.set(email, resposta.body.token);
  return resposta.body.token;
}

module.exports = { obterToken };
