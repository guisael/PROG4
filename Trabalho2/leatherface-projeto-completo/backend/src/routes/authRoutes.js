const express = require('express');
const AuthController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/auth/register -> cria um novo usuário (usado para criar o admin)
router.post('/register', AuthController.register);

// POST /api/auth/login -> autentica e retorna um token JWT
router.post('/login', AuthController.login);

// GET /api/auth/me -> retorna os dados do usuário autenticado
router.get('/me', authMiddleware, AuthController.me);

module.exports = router;
