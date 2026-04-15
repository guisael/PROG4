const express = require('express');
const CuriosidadeController = require('../controllers/curiosidadeController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Rotas públicas: o Front-end consome estes dados dinamicamente
router.get('/', CuriosidadeController.list);
router.get('/:id', CuriosidadeController.getOne);

// Rotas protegidas: exigem autenticação JWT
router.post('/', authMiddleware, CuriosidadeController.create);
router.put('/:id', authMiddleware, CuriosidadeController.update);
router.delete('/:id', authMiddleware, CuriosidadeController.remove);

module.exports = router;
