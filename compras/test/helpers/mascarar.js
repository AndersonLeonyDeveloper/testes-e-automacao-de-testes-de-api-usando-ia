/**
 * Campos que nunca devem aparecer no relatório: o relatório Mochawesome é
 * publicado como artifact no pipeline e não passa pela máscara de Secrets
 * que o GitHub aplica aos logs.
 */
const CAMPOS_SENSIVEIS = ['password', 'token'];
const VALOR_MASCARADO = '<valor mascarado>';

/**
 * Devolve uma cópia do valor com os campos sensíveis substituídos, em
 * qualquer nível de profundidade. O valor original não é alterado, então
 * as asserções continuam usando os dados reais.
 */
function mascarar(valor) {
  if (Array.isArray(valor)) return valor.map(mascarar);
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(
      Object.entries(valor).map(([chave, conteudo]) => [
        chave,
        CAMPOS_SENSIVEIS.includes(chave) ? VALOR_MASCARADO : mascarar(conteudo),
      ]),
    );
  }
  return valor;
}

module.exports = { mascarar, CAMPOS_SENSIVEIS, VALOR_MASCARADO };
