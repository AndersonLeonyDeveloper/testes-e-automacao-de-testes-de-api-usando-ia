const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../docs/swagger.json');
const { createLogger } = require('../utils/logger');

const logger = createLogger('controller', 'DocsController');
const router = express.Router();

// GET /api-docs.json -> especificação OpenAPI em JSON
router.get('/api-docs.json', (req, res) => {
  logger.debug('Especificação OpenAPI solicitada');
  res.status(200).json(swaggerDocument);
});

// GET /api-docs -> interface do Swagger UI
router.use(
  '/api-docs',
  (req, res, next) => {
    if (req.path === '/') logger.debug('Swagger UI solicitado');
    next();
  },
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, { customSiteTitle: 'Compras API - Swagger' }),
);

module.exports = router;
