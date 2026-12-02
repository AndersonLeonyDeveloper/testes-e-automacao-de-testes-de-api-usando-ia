const { AsyncResource } = require('async_hooks');
const { createLogger } = require('../utils/logger');

const logger = createLogger('middleware', 'RequestLogger');

/** Registra o início e o fim de cada requisição HTTP, com status e duração. */
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  logger.info('Requisição recebida', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  // AsyncResource.bind preserva o contexto (requestId) quando o evento disparar.
  res.on('finish', AsyncResource.bind(() => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const meta = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      userId: req.user?.id,
    };
    if (res.statusCode >= 500) logger.error('Requisição finalizada com erro', meta);
    else if (res.statusCode >= 400) logger.warn('Requisição finalizada com falha do cliente', meta);
    else logger.info('Requisição finalizada', meta);
  }));

  next();
}

module.exports = requestLogger;
