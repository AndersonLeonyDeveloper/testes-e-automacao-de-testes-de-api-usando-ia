/**
 * Erro de negócio/aplicação com status HTTP associado.
 * Lançado pelas camadas Model e Service e tratado pelo middleware de erros.
 */
class AppError extends Error {
  constructor(message, statusCode = 400, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    if (details !== undefined) this.details = details;
  }
}

module.exports = AppError;
