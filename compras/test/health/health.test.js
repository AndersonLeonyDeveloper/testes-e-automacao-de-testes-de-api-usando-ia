const { enviar } = require('../helpers/api');
const { validarContrato } = require('../helpers/contrato');

describe('Health - GET /health', function () {
  it('CT01 - 200: corpo segue o schema Health', async function () {
    const resposta = await enviar({ metodo: 'GET', rota: '/health' });

    validarContrato(this, resposta, { operacao: 'GET /health', status: 200 });
  });

  // O 503 só ocorre se o banco em memória falhar, o que não pode ser
  // provocado por requisição. Fica registrado como pendente no relatório.
  it.skip('CT02 - 503: corpo segue o schema Health (não provocável por requisição)');
});
