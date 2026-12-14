/** Gera um e-mail único por execução, para cadastros que não podem repetir. */
function emailUnico(prefixo, dominio) {
  const sufixo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return `${prefixo}.${sufixo}@${dominio}`;
}

module.exports = { emailUnico };
