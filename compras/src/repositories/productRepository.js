const { db } = require('../database/memoryDatabase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('repository', 'ProductRepository');

function findAll({ name } = {}) {
  let products = db.products;
  if (name) {
    const term = name.toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(term));
  }
  logger.debug('Listagem de produtos', { filter: name || null, count: products.length });
  return products;
}

function findById(id) {
  const product = db.products.find((p) => p.id === id) || null;
  logger.debug('Busca de produto por id', { id, found: Boolean(product) });
  return product;
}

function decreaseStock(id, quantity) {
  const product = findById(id);
  const before = product.stock;
  product.stock -= quantity;
  logger.info('Estoque atualizado', { productId: id, before, after: product.stock, quantity });
  return product;
}

module.exports = { findAll, findById, decreaseStock };
