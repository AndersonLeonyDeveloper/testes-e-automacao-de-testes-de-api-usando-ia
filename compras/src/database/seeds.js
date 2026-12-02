/**
 * Dados de teste carregados na inicialização da aplicação.
 * Todos os usuários usam a mesma senha: Senha@123
 */

const DEFAULT_PASSWORD = 'Senha@123';

const users = [
  { name: 'Ana Silva', email: 'ana@compras.com' },
  { name: 'Bruno Souza', email: 'bruno@compras.com' },
  { name: 'Carla Lima', email: 'carla@compras.com' },
];

const products = [
  { name: 'Arroz Branco 5kg', description: 'Arroz tipo 1, pacote de 5kg', price: 27.9, stock: 100 },
  { name: 'Feijão Carioca 1kg', description: 'Feijão carioca tipo 1', price: 8.49, stock: 150 },
  { name: 'Café Torrado 500g', description: 'Café torrado e moído', price: 18.9, stock: 80 },
  { name: 'Leite Integral 1L', description: 'Leite UHT integral', price: 5.29, stock: 200 },
  { name: 'Açúcar Refinado 1kg', description: 'Açúcar refinado', price: 4.99, stock: 120 },
  { name: 'Azeite Extra Virgem 500ml', description: 'Azeite de oliva extra virgem', price: 39.9, stock: 40 },
  { name: 'Detergente 500ml', description: 'Detergente líquido neutro', price: 2.79, stock: 300 },
  { name: 'Sabão em Pó 1,6kg', description: 'Sabão em pó para roupas', price: 21.5, stock: 60 },
  { name: 'Papel Higiênico 12 rolos', description: 'Folha dupla, 12 rolos de 30m', price: 19.9, stock: 70 },
  { name: 'Chocolate ao Leite 90g', description: 'Barra de chocolate ao leite (sem estoque, útil para testes)', price: 7.5, stock: 0 },
  { name: 'Biscoito Recheado 130g', description: 'Estoque baixo, útil para testes de limite', price: 3.29, stock: 2 },
];

// userIndex/productIndex referem-se às posições (base 1) nas listas acima.
const purchases = [
  {
    userIndex: 1,
    paymentMethod: 'pix',
    items: [
      { productIndex: 1, quantity: 2 },
      { productIndex: 3, quantity: 1 },
    ],
  },
  {
    userIndex: 1,
    paymentMethod: 'credit_card',
    items: [{ productIndex: 4, quantity: 6 }],
  },
  {
    userIndex: 2,
    paymentMethod: 'boleto',
    items: [
      { productIndex: 6, quantity: 1 },
      { productIndex: 7, quantity: 3 },
      { productIndex: 9, quantity: 1 },
    ],
  },
];

module.exports = { DEFAULT_PASSWORD, users, products, purchases };
