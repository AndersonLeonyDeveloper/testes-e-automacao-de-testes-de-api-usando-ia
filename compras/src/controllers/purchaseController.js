const express = require('express');
const purchaseService = require('../services/purchaseService');
const authenticate = require('../middlewares/authenticate');
const { createLogger } = require('../utils/logger');

const logger = createLogger('controller', 'PurchaseController');
const router = express.Router();

// POST /purchases -> realiza uma compra para o usuário autenticado
router.post('/purchases', authenticate, (req, res) => {
  logger.info('Realização de compra solicitada', { userId: req.user.id });
  const purchase = purchaseService.create(req.user.id, req.body);
  res.status(201).json(purchase);
});

// GET /purchases -> lista as compras do usuário autenticado
router.get('/purchases', authenticate, (req, res) => {
  logger.info('Listagem de compras solicitada', { userId: req.user.id });
  res.status(200).json(purchaseService.listByUser(req.user.id));
});

// GET /purchases/:id -> detalhe de uma compra do usuário autenticado
router.get('/purchases/:id', authenticate, (req, res) => {
  logger.info('Detalhe de compra solicitado', { userId: req.user.id, purchaseId: req.params.id });
  res.status(200).json(purchaseService.getById(req.user.id, Number(req.params.id)));
});

module.exports = router;
