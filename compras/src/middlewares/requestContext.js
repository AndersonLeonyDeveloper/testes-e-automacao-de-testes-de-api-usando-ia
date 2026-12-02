const { randomUUID } = require('crypto');
const { requestContext } = require('../utils/logger');

/**
 * Gera (ou reaproveita, se enviado pelo cliente) um identificador único por
 * requisição. Ele é devolvido no header X-Request-Id e anexado a todos os
 * logs gerados durante a requisição, em todas as camadas.
 */
function requestContextMiddleware(req, res, next) {
  const incoming = req.get('X-Request-Id');
  const requestId = incoming && incoming.length <= 100 ? incoming : randomUUID();
  req.requestId = requestId;
  res.set('X-Request-Id', requestId);
  requestContext.run({ requestId }, () => next());
}

module.exports = requestContextMiddleware;
