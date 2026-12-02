const bcrypt = require('bcryptjs');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const tokenService = require('./tokenService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('service', 'UserService');

async function register(data) {
  logger.debug('Iniciando cadastro de usuário', { email: data?.email });
  User.validateRegistration(data);

  if (userRepository.findByEmail(data.email)) {
    logger.warn('Cadastro recusado: e-mail já cadastrado', { email: data.email });
    throw new AppError('E-mail já cadastrado.', 409);
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = userRepository.create({ name: data.name.trim(), email: data.email, passwordHash });
  logger.info('Usuário cadastrado com sucesso', { userId: user.id });
  return user;
}

async function login(data) {
  logger.debug('Tentativa de login', { email: data?.email });
  User.validateLogin(data);

  const user = userRepository.findByEmail(data.email);
  const passwordOk = user ? await bcrypt.compare(data.password, user.passwordHash) : false;

  if (!user || !passwordOk) {
    logger.warn('Login recusado: credenciais inválidas', { email: data.email, userExists: Boolean(user) });
    throw new AppError('E-mail ou senha inválidos.', 401);
  }

  const token = tokenService.generate(user);
  logger.info('Login realizado com sucesso', { userId: user.id });
  return { ...token, user };
}

function getById(id) {
  const user = userRepository.findById(id);
  if (!user) {
    logger.warn('Usuário não encontrado', { userId: id });
    throw new AppError('Usuário não encontrado.', 404);
  }
  return user;
}

module.exports = { register, login, getById };
