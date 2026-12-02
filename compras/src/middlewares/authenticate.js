const tokenService = require('../services/tokenService');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('middleware', 'Authenticate');

/**
 * Exige um token JWT válido no header: Authorization: Bearer <token>
 * Em caso de sucesso, disponibiliza o usuário autenticado em req.user.
 */
function authenticate(req, res, next) {
  const header = req.get('Authorization');

  if (!header) {
    logger.warn('Acesso negado: header Authorization ausente', { url: req.originalUrl });
    return next(new AppError('Token não informado.', 401));
  }

  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    logger.warn('Acesso negado: formato do header Authorization inválido', { url: req.originalUrl });
    return next(new AppError('Formato do token inválido. Use: Bearer <token>.', 401));
  }

  try {
    const payload = tokenService.verify(token);
    const user = userRepository.findById(Number(payload.sub));
    if (!user) {
      logger.warn('Acesso negado: usuário do token não existe mais', { userId: payload.sub });
      return next(new AppError('Usuário do token não encontrado.', 401));
    }
    req.user = { id: user.id, email: user.email, name: user.name };
    logger.debug('Usuário autenticado', { userId: user.id });
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = authenticate;
