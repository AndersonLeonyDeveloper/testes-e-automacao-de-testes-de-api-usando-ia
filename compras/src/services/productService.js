const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('service', 'ProductService');

function list(filters = {}) {
  const products = productRepository.findAll(filters);
  logger.info('Produtos listados', { count: products.length, filter: filters.name || null });
  return products;
}

function getById(id) {
  if (!Number.isInteger(id) || id <= 0) {
    logger.warn('Id de produto inválido', { id });
    throw new AppError('Id do produto deve ser um inteiro positivo.', 400);
  }
  const product = productRepository.findById(id);
  if (!product) {
    logger.warn('Produto não encontrado', { productId: id });
    throw new AppError('Produto não encontrado.', 404);
  }
  return product;
}

module.exports = { list, getById };
