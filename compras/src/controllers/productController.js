const express = require('express');
const productService = require('../services/productService');
const authenticate = require('../middlewares/authenticate');
const { createLogger } = require('../utils/logger');

const logger = createLogger('controller', 'ProductController');
const router = express.Router();

// GET /products?name=... -> lista produtos (filtro opcional por nome)
router.get('/products', authenticate, (req, res) => {
  const name = typeof req.query.name === 'string' ? req.query.name.trim() : undefined;
  logger.info('Listagem de produtos solicitada', { name: name || null });
  res.status(200).json(productService.list({ name }));
});

// GET /products/:id -> detalhe de um produto
router.get('/products/:id', authenticate, (req, res) => {
  logger.info('Detalhe de produto solicitado', { productId: req.params.id });
  res.status(200).json(productService.getById(Number(req.params.id)));
});

module.exports = router;
