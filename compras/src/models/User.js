const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('model', 'User');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class User {
  constructor({ id, name, email, passwordHash, createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt || new Date().toISOString();
  }

  /** Normaliza o e-mail para comparação/armazenamento. */
  static normalizeEmail(email) {
    return String(email).trim().toLowerCase();
  }

  /** Valida os dados de cadastro de um usuário. Lança AppError (400) se inválido. */
  static validateRegistration(data) {
    const errors = [];
    const body = data || {};

    if (typeof body.name !== 'string' || body.name.trim().length < 2) {
      errors.push({ field: 'name', message: 'Nome é obrigatório e deve ter ao menos 2 caracteres.' });
    }
    if (typeof body.email !== 'string' || !EMAIL_REGEX.test(body.email.trim())) {
      errors.push({ field: 'email', message: 'E-mail é obrigatório e deve ser válido.' });
    }
    if (typeof body.password !== 'string' || body.password.length < 6) {
      errors.push({ field: 'password', message: 'Senha é obrigatória e deve ter ao menos 6 caracteres.' });
    }

    if (errors.length) {
      logger.warn('Dados de cadastro inválidos', { errors });
      throw new AppError('Dados de cadastro inválidos.', 400, errors);
    }
    logger.debug('Dados de cadastro válidos');
  }

  /** Valida os dados de login. Lança AppError (400) se inválido. */
  static validateLogin(data) {
    const errors = [];
    const body = data || {};
    if (typeof body.email !== 'string' || !body.email.trim()) {
      errors.push({ field: 'email', message: 'E-mail é obrigatório.' });
    }
    if (typeof body.password !== 'string' || !body.password) {
      errors.push({ field: 'password', message: 'Senha é obrigatória.' });
    }
    if (errors.length) {
      logger.warn('Dados de login inválidos', { errors });
      throw new AppError('Dados de login inválidos.', 400, errors);
    }
  }

  /** Representação pública (sem o hash da senha). */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      createdAt: this.createdAt,
    };
  }
}

module.exports = User;
