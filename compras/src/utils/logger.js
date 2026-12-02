const fs = require('fs');
const path = require('path');
const { AsyncLocalStorage } = require('async_hooks');
const config = require('../config');

/**
 * Logger estruturado por camada.
 *
 * - Cada entrada de log informa a camada (server, controller, middleware,
 *   service, model, repository, database) e o componente que gerou o evento.
 * - O requestId da requisição atual é anexado automaticamente (via
 *   AsyncLocalStorage), permitindo rastrear uma requisição por todas as camadas.
 * - Saídas:
 *     logs/app.log   -> todos os eventos (JSON, uma linha por evento)
 *     logs/error.log -> apenas eventos de nível "error"
 *     console        -> formato legível (desative com LOG_CONSOLE=false)
 */

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const SENSITIVE_KEYS = ['password', 'passwordhash', 'token', 'authorization', 'secret'];

const requestContext = new AsyncLocalStorage();

fs.mkdirSync(config.log.dir, { recursive: true });
const appStream = fs.createWriteStream(path.join(config.log.dir, 'app.log'), { flags: 'a' });
const errorStream = fs.createWriteStream(path.join(config.log.dir, 'error.log'), { flags: 'a' });

function sanitize(value, depth = 0) {
  if (depth > 5) return '[profundidade máxima]';
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      statusCode: value.statusCode,
      stack: value.stack,
    };
  }
  if (Array.isArray(value)) return value.map((item) => sanitize(item, depth + 1));
  if (value && typeof value === 'object') {
    const result = {};
    for (const [key, val] of Object.entries(value)) {
      result[key] = SENSITIVE_KEYS.includes(key.toLowerCase()) ? '[OCULTO]' : sanitize(val, depth + 1);
    }
    return result;
  }
  return value;
}

function write(level, layer, component, message, meta) {
  if (LEVELS[level] < (LEVELS[config.log.level] ?? LEVELS.debug)) return;

  const store = requestContext.getStore();
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    layer,
    component,
    requestId: store?.requestId,
    message,
  };
  if (meta !== undefined && !(typeof meta === 'object' && Object.keys(meta).length === 0)) {
    entry.meta = sanitize(meta);
  }

  const line = JSON.stringify(entry);
  appStream.write(`${line}\n`);
  if (level === 'error') errorStream.write(`${line}\n`);

  if (config.log.console) {
    const rid = entry.requestId ? ` (${entry.requestId})` : '';
    const extra = entry.meta ? ` ${JSON.stringify(entry.meta)}` : '';
    const text = `[${entry.timestamp}] ${level.toUpperCase().padEnd(5)} [${layer}:${component}]${rid} ${message}${extra}`;
    const out = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
    out(text);
  }
}

/**
 * Cria um logger para uma camada/componente específico.
 * @param {string} layer ex.: 'service'
 * @param {string} component ex.: 'PurchaseService'
 */
function createLogger(layer, component) {
  return {
    debug: (message, meta) => write('debug', layer, component, message, meta),
    info: (message, meta) => write('info', layer, component, message, meta),
    warn: (message, meta) => write('warn', layer, component, message, meta),
    error: (message, meta) => write('error', layer, component, message, meta),
  };
}

module.exports = { createLogger, requestContext };
