const express = require('express');

const requestContext = require('../middlewares/requestContext');
const requestLogger = require('../middlewares/requestLogger');
const notFound = require('../middlewares/notFound');
const errorHandler = require('../middlewares/errorHandler');

const healthController = require('../controllers/healthController');
const docsController = require('../controllers/docsController');
const userController = require('../controllers/userController');
const productController = require('../controllers/productController');
const purchaseController = require('../controllers/purchaseController');

const { createLogger } = require('../utils/logger');

const logger = createLogger('server', 'App');

/**
 * Monta a aplicação Express.
 * As rotas e verbos são registrados diretamente em cada controller;
 * aqui apenas os controllers são acoplados à aplicação.
 *
 * Exportado separadamente do listen() para facilitar testes automatizados
 * futuros (ex.: supertest).
 */
function createApp() {
  const app = express();

  app.disable('x-powered-by');

  // Middlewares globais
  app.use(requestContext);
  app.use(requestLogger);
  app.use(express.json({ limit: '100kb' }));

  // Controllers (cada um registra as próprias rotas)
  const controllers = { healthController, docsController, userController, productController, purchaseController };
  Object.entries(controllers).forEach(([name, router]) => {
    app.use(router);
    logger.debug('Controller registrado', { controller: name });
  });

  // Tratamento de rota inexistente e de erros
  app.use(notFound);
  app.use(errorHandler);

  logger.info('Aplicação Express montada');
  return app;
}

module.exports = createApp;
