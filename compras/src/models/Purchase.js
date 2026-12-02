const AppError = require('../utils/AppError');
const { round2 } = require('../utils/money');
const { createLogger } = require('../utils/logger');

const logger = createLogger('model', 'Purchase');

const PAYMENT_METHODS = ['pix', 'credit_card', 'debit_card', 'boleto'];
const MAX_QUANTITY_PER_ITEM = 100;

class Purchase {
  /**
   * @param {object} data
   * @param {Array<{productId:number, productName:string, unitPrice:number, quantity:number}>} data.items
   */
  constructor({ id, userId, items, paymentMethod, status, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.items = items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      subtotal: round2(item.unitPrice * item.quantity),
    }));
    this.total = round2(this.items.reduce((sum, item) => sum + item.subtotal, 0));
    this.paymentMethod = paymentMethod;
    this.status = status || 'CONFIRMED';
    this.createdAt = createdAt || new Date().toISOString();
  }

  static get PAYMENT_METHODS() {
    return PAYMENT_METHODS;
  }

  static get MAX_QUANTITY_PER_ITEM() {
    return MAX_QUANTITY_PER_ITEM;
  }

  /** Valida o corpo da requisição de compra. Lança AppError (400) se inválido. */
  static validateInput(data) {
    const errors = [];
    const body = data || {};

    if (!Array.isArray(body.items) || body.items.length === 0) {
      errors.push({ field: 'items', message: 'A compra deve conter ao menos 1 item.' });
    } else {
      const seen = new Set();
      body.items.forEach((item, index) => {
        const productId = item?.productId;
        const quantity = item?.quantity;
        if (!Number.isInteger(productId) || productId <= 0) {
          errors.push({ field: `items[${index}].productId`, message: 'productId deve ser um inteiro positivo.' });
        } else if (seen.has(productId)) {
          errors.push({ field: `items[${index}].productId`, message: 'Produto repetido na compra; informe a quantidade total em um único item.' });
        } else {
          seen.add(productId);
        }
        if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_QUANTITY_PER_ITEM) {
          errors.push({ field: `items[${index}].quantity`, message: `quantity deve ser um inteiro entre 1 e ${MAX_QUANTITY_PER_ITEM}.` });
        }
      });
    }

    if (!PAYMENT_METHODS.includes(body.paymentMethod)) {
      errors.push({ field: 'paymentMethod', message: `paymentMethod deve ser um de: ${PAYMENT_METHODS.join(', ')}.` });
    }

    if (errors.length) {
      logger.warn('Dados de compra inválidos', { errors });
      throw new AppError('Dados de compra inválidos.', 400, errors);
    }
    logger.debug('Dados de compra válidos', { itemCount: body.items.length });
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      items: this.items,
      total: this.total,
      paymentMethod: this.paymentMethod,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

module.exports = Purchase;
