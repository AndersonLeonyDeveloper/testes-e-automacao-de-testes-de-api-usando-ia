const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('middleware', 'ErrorHandler');

/**
 * Tratamento centralizado de erros.
 * Formato de resposta:
 *   { "error": { "status": 400, "message": "...", "details": [...], "requestId": "..." } }
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = 500;
  let message = 'Erro interno do servidor.';
  let details;

  if (err instanceof AppError) {
    status = err.statusCode;
    message = err.message;
    details = err.details;
    logger.warn('Erro de aplicação tratado', { status, message, method: req.method, url: req.originalUrl });
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'JSON inválido no corpo da requisição.';
    logger.warn('Corpo da requisição com JSON malformado', { url: req.originalUrl });
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Corpo da requisição muito grande.';
    logger.warn('Corpo da requisição excede o limite', { url: req.originalUrl });
  } else {
    logger.error('Erro inesperado', { method: req.method, url: req.originalUrl, error: err });
  }

  const body = { error: { status, message, requestId: req.requestId } };
  if (details !== undefined) body.error.details = details;
  res.status(status).json(body);
}

module.exports = errorHandler;
