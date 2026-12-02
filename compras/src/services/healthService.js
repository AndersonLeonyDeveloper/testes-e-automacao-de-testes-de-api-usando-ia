const { stats } = require('../database/memoryDatabase');
const { createLogger } = require('../utils/logger');
const pkg = require('../../package.json');

const logger = createLogger('service', 'HealthService');

function check() {
  let database;
  try {
    database = { status: 'UP', ...stats() };
  } catch (err) {
    logger.error('Falha ao verificar o banco em memória', { error: err });
    database = { status: 'DOWN', error: err.message };
  }

  const memory = process.memoryUsage();
  const status = database.status === 'UP' ? 'UP' : 'DOWN';
  const result = {
    status,
    name: pkg.name,
    version: pkg.version,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    checks: {
      database,
      memory: {
        status: 'UP',
        rssMB: Math.round(memory.rss / 1024 / 1024),
        heapUsedMB: Math.round(memory.heapUsed / 1024 / 1024),
      },
    },
  };
  logger.debug('Health check executado', { status });
  return result;
}

module.exports = { check };
