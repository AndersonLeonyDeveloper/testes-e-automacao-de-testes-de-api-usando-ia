const { db, nextId } = require('../database/memoryDatabase');
const User = require('../models/User');
const { createLogger } = require('../utils/logger');

const logger = createLogger('repository', 'UserRepository');

function findById(id) {
  const user = db.users.find((u) => u.id === id) || null;
  logger.debug('Busca de usuário por id', { id, found: Boolean(user) });
  return user;
}

function findByEmail(email) {
  const normalized = User.normalizeEmail(email);
  const user = db.users.find((u) => u.email === normalized) || null;
  logger.debug('Busca de usuário por e-mail', { email: normalized, found: Boolean(user) });
  return user;
}

function create({ name, email, passwordHash }) {
  const user = new User({ id: nextId('users'), name, email: User.normalizeEmail(email), passwordHash });
  db.users.push(user);
  logger.info('Usuário persistido', { id: user.id, email: user.email });
  return user;
}

module.exports = { findById, findByEmail, create };
