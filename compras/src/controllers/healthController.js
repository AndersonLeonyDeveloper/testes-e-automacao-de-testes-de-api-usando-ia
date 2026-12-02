const express = require('express');
const healthService = require('../services/healthService');
const { createLogger } = require('../utils/logger');

const logger = createLogger('controller', 'HealthController');
const router = express.Router();

// GET /health -> verifica se a API está de pé e saudável
router.get('/health', (req, res) => {
  logger.debug('Health check solicitado');
  const result = healthService.check();
  res.status(result.status === 'UP' ? 200 : 503).json(result);
});

module.exports = router;
