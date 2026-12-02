const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('middleware', 'NotFound');

/** Responde 404 para qualquer rota que não foi registrada por um controller. */
function notFound(req, res, next) {
  logger.warn('Rota não encontrada', { method: req.method, url: req.originalUrl });
  next(new AppError(`Rota ${req.method} ${req.originalUrl} não encontrada.`, 404));
}

module.exports = notFound;
