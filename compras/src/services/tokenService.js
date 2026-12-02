const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('service', 'TokenService');

function generate(user) {
  const token = jwt.sign({ sub: String(user.id), email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
  logger.info('Token JWT gerado', { userId: user.id, expiresIn: config.jwt.expiresIn });
  return { token, type: 'Bearer', expiresIn: config.jwt.expiresIn };
}

function verify(token) {
  try {
    const payload = jwt.verify(token, config.jwt.secret);
    logger.debug('Token JWT válido', { userId: payload.sub });
    return payload;
  } catch (err) {
    const expired = err.name === 'TokenExpiredError';
    logger.warn('Falha na verificação do token JWT', { reason: err.name, detail: err.message });
    throw new AppError(expired ? 'Token expirado.' : 'Token inválido.', 401);
  }
}

module.exports = { generate, verify };
