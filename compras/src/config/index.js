const path = require('path');

/**
 * Configurações centralizadas da aplicação.
 * Todos os valores podem ser sobrescritos por variáveis de ambiente.
 */
const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || 'compras-api-segredo-local-de-desenvolvimento',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  log: {
    // debug | info | warn | error
    level: process.env.LOG_LEVEL || 'debug',
    dir: process.env.LOG_DIR || path.resolve(__dirname, '..', '..', 'logs'),
    console: process.env.LOG_CONSOLE !== 'false',
  },
};

module.exports = config;
