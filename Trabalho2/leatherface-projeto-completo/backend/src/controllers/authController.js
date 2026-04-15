const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-nao-use-em-producao';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';

function generateToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

const AuthController = {
  register(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'A senha deve ter ao menos 6 caracteres.' });
    }

    const existing = UserModel.findByUsername(username);
    if (existing) {
      return res.status(409).json({ error: 'Usuário já existe.' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const user = UserModel.create({ username, passwordHash });
    const token = generateToken(user);

    return res.status(201).json({ user, token });
  },

  login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuário e senha são obrigatórios.' });
    }

    const user = UserModel.findByUsername(username);
    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const passwordMatches = bcrypt.compareSync(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const token = generateToken(user);
    return res.status(200).json({
      user: { id: user.id, username: user.username },
      token,
    });
  },

  me(req, res) {
    const user = UserModel.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }
    return res.status(200).json({ user });
  },
};

module.exports = AuthController;
