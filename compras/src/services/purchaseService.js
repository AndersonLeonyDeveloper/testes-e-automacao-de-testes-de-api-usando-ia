const Purchase = require('../models/Purchase');
const purchaseRepository = require('../repositories/purchaseRepository');
const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('service', 'PurchaseService');

/**
 * Realiza uma compra para o usuário autenticado.
 * Regras:
 *  - todos os produtos devem existir (404);
 *  - todos os produtos devem ter estoque suficiente (422);
 *  - o estoque só é baixado depois que TODOS os itens forem validados.
 */
function create(userId, data) {
  logger.debug('Iniciando realização de compra', { userId, items: data?.items });
  Purchase.validateInput(data);

  const resolvedItems = data.items.map(({ productId, quantity }) => {
    const product = productRepository.findById(productId);
    if (!product) {
      logger.warn('Compra recusada: produto inexistente', { userId, productId });
      throw new AppError(`Produto ${productId} não encontrado.`, 404);
    }
    if (!product.hasStock(quantity)) {
      logger.warn('Compra recusada: estoque insuficiente', {
        userId,
        productId,
        requested: quantity,
        available: product.stock,
      });
      throw new AppError(`Estoque insuficiente para o produto "${product.name}". Disponível: ${product.stock}.`, 422, {
        productId,
        requested: quantity,
        available: product.stock,
      });
    }
    return { productId: product.id, productName: product.name, unitPrice: product.price, quantity };
  });

  resolvedItems.forEach(({ productId, quantity }) => productRepository.decreaseStock(productId, quantity));

  const purchase = purchaseRepository.create({ userId, items: resolvedItems, paymentMethod: data.paymentMethod });
  logger.info('Compra realizada com sucesso', { purchaseId: purchase.id, userId, total: purchase.total });
  return purchase;
}

function listByUser(userId) {
  const purchases = purchaseRepository.findByUserId(userId);
  logger.info('Compras do usuário listadas', { userId, count: purchases.length });
  return purchases;
}

function getById(userId, purchaseId) {
  if (!Number.isInteger(purchaseId) || purchaseId <= 0) {
    logger.warn('Id de compra inválido', { purchaseId });
    throw new AppError('Id da compra deve ser um inteiro positivo.', 400);
  }
  const purchase = purchaseRepository.findById(purchaseId);
  // Compras de outros usuários são tratadas como inexistentes para não vazar informação.
  if (!purchase || purchase.userId !== userId) {
    logger.warn('Compra não encontrada para o usuário', { userId, purchaseId, exists: Boolean(purchase) });
    throw new AppError('Compra não encontrada.', 404);
  }
  return purchase;
}

module.exports = { create, listByUser, getById };
