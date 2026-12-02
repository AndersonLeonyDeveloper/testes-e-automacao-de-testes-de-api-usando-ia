const { db, nextId } = require('../database/memoryDatabase');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('repository', 'PurchaseRepository');

function findByUserId(userId) {
  const purchases = db.purchases.filter((p) => p.userId === userId);
  logger.debug('Listagem de compras do usuário', { userId, count: purchases.length });
  return purchases;
}

function findById(id) {
  const purchase = db.purchases.find((p) => p.id === id) || null;
  logger.debug('Busca de compra por id', { id, found: Boolean(purchase) });
  return purchase;
}

function create({ userId, items, paymentMethod }) {
  const purchase = new Purchase({ id: nextId('purchases'), userId, items, paymentMethod });
  db.purchases.push(purchase);
  logger.info('Compra persistida', { id: purchase.id, userId, total: purchase.total });
  return purchase;
}

module.exports = { findByUserId, findById, create };
