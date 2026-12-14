/**
 * Hooks globais do Mocha (carregados pelo .mocharc.json).
 * Antes de qualquer teste, confere se as variáveis do .env existem e se a API
 * está de pé, para falhar logo com uma mensagem clara.
 */
const VARIAVEIS_OBRIGATORIAS = ['BASE_URL', 'TEST_USER_EMAIL', 'TEST_USER_PASSWORD', 'NEW_USER_PASSWORD'];

exports.mochaHooks = {
  async beforeAll() {
    const faltando = VARIAVEIS_OBRIGATORIAS.filter((nome) => !process.env[nome]);
    if (faltando.length) {
      throw new Error(`Variáveis ausentes no .env: ${faltando.join(', ')}. Use o .env.example como modelo.`);
    }

    try {
      const resposta = await fetch(`${process.env.BASE_URL}/health`);
      if (!resposta.ok) throw new Error(`status ${resposta.status}`);
    } catch (erro) {
      throw new Error(
        `A API não respondeu em ${process.env.BASE_URL}/health (${erro.message}). ` +
          'Suba a API com "npm start" em outro terminal antes de rodar os testes.',
      );
    }
  },
};
