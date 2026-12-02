const bcrypt = require('bcryptjs');
const seeds = require('./seeds');
const User = require('../models/User');
const Product = require('../models/Product');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('database', 'MemoryDatabase');

/**
 * Banco de dados em memória.
 * Os dados vivem apenas enquanto o processo estiver rodando:
 * ao reiniciar a API, tudo volta ao estado dos dados de teste (seeds).
 */
const db = {
  users: [],
  products: [],
  purchases: [],
  sequences: { users: 0, products: 0, purchases: 0 },
};

function nextId(collection) {
  db.sequences[collection] += 1;
  return db.sequences[collection];
}

function clear() {
  db.users.length = 0;
  db.products.length = 0;
  db.purchases.length = 0;
  db.sequences = { users: 0, products: 0, purchases: 0 };
}

function seed() {
  const passwordHash = bcrypt.hashSync(seeds.DEFAULT_PASSWORD, 10);

  seeds.users.forEach((u) => {
    db.users.push(new User({ id: nextId('users'), name: u.name, email: u.email, passwordHash }));
  });

  seeds.products.forEach((p) => {
    db.products.push(new Product({ id: nextId('products'), ...p }));
  });

  // As compras de teste são históricas: o estoque dos seeds já considera essas saídas.
  seeds.purchases.forEach((p) => {
    const user = db.users[p.userIndex - 1];
    const items = p.items.map(({ productIndex, quantity }) => {
      const product = db.products[productIndex - 1];
      return { productId: product.id, productName: product.name, unitPrice: product.price, quantity };
    });
    db.purchases.push(new Purchase({ id: nextId('purchases'), userId: user.id, items, paymentMethod: p.paymentMethod }));
  });

  logger.info('Dados de teste carregados', {
    users: db.users.length,
    products: db.products.length,
    purchases: db.purchases.length,
  });
}

/** Restaura o banco ao estado inicial (útil para testes automatizados futuros). */
function reset() {
  logger.warn('Banco em memória sendo reiniciado');
  clear();
  seed();
}

function stats() {
  return {
    users: db.users.length,
    products: db.products.length,
    purchases: db.purchases.length,
  };
}

seed();

module.exports = { db, nextId, reset, stats };
