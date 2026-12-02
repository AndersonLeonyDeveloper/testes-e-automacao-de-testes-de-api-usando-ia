const config = require('../config');
const createApp = require('./app');
const { createLogger } = require('../utils/logger');

const logger = createLogger('server', 'HttpServer');

process.on('uncaughtException', (err) => {
  logger.error('Exceção não tratada', { error: err });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Promise rejeitada sem tratamento', { error: reason });
});

const app = createApp();

const server = app.listen(config.port, () => {
  const base = `http://localhost:${config.port}`;
  logger.info('Servidor iniciado', {
    env: config.env,
    port: config.port,
    health: `${base}/health`,
    swagger: `${base}/api-docs`,
    logDir: config.log.dir,
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    logger.error(`Porta ${config.port} já está em uso. Use outra porta, ex.: PORT=3001 npm start`, { error: err });
  } else {
    logger.error('Erro no servidor HTTP', { error: err });
  }
  process.exit(1);
});

function shutdown(signal) {
  logger.info('Sinal de encerramento recebido, finalizando servidor', { signal });
  server.close(() => {
    logger.info('Servidor finalizado');
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = server;
