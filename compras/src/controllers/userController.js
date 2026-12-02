const express = require('express');
const userService = require('../services/userService');
const authenticate = require('../middlewares/authenticate');
const { createLogger } = require('../utils/logger');

const logger = createLogger('controller', 'UserController');
const router = express.Router();

// POST /users/register -> cadastro de usuário
router.post('/users/register', async (req, res) => {
  logger.info('Cadastro de usuário solicitado', { email: req.body?.email });
  const user = await userService.register(req.body);
  res.status(201).json(user);
});

// POST /users/login -> login e emissão do token JWT
router.post('/users/login', async (req, res) => {
  logger.info('Login solicitado', { email: req.body?.email });
  const result = await userService.login(req.body);
  res.status(200).json(result);
});

// GET /users/me -> dados do usuário autenticado
router.get('/users/me', authenticate, (req, res) => {
  logger.info('Dados do usuário autenticado solicitados', { userId: req.user.id });
  res.status(200).json(userService.getById(req.user.id));
});

module.exports = router;
