const CuriosidadeModel = require('../models/curiosidadeModel');

function validatePayload(body, { partial = false } = {}) {
  const errors = [];
  const { titulo, conteudo, ordem } = body;

  if (!partial || titulo !== undefined) {
    if (!titulo || typeof titulo !== 'string' || !titulo.trim()) {
      errors.push('O campo "titulo" é obrigatório e deve ser um texto não vazio.');
    }
  }

  if (!partial || conteudo !== undefined) {
    if (!conteudo || typeof conteudo !== 'string' || !conteudo.trim()) {
      errors.push('O campo "conteudo" é obrigatório e deve ser um texto não vazio.');
    }
  }

  if (ordem !== undefined && (typeof ordem !== 'number' || !Number.isInteger(ordem))) {
    errors.push('O campo "ordem" deve ser um número inteiro.');
  }

  return errors;
}

const CuriosidadeController = {
  list(req, res) {
    const curiosidades = CuriosidadeModel.findAll();
    return res.status(200).json(curiosidades);
  },

  getOne(req, res) {
    const { id } = req.params;
    const curiosidade = CuriosidadeModel.findById(id);
    if (!curiosidade) {
      return res.status(404).json({ error: 'Curiosidade não encontrada.' });
    }
    return res.status(200).json(curiosidade);
  },

  create(req, res) {
    const errors = validatePayload(req.body);
    if (errors.length) {
      return res.status(400).json({ errors });
    }

    const { titulo, conteudo, imagem, ordem } = req.body;
    const nova = CuriosidadeModel.create({ titulo, conteudo, imagem, ordem });
    return res.status(201).json(nova);
  },

  update(req, res) {
    const { id } = req.params;
    const existing = CuriosidadeModel.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Curiosidade não encontrada.' });
    }

    const errors = validatePayload(req.body, { partial: true });
    if (errors.length) {
      return res.status(400).json({ errors });
    }

    const atualizada = CuriosidadeModel.update(id, req.body);
    return res.status(200).json(atualizada);
  },

  remove(req, res) {
    const { id } = req.params;
    const existing = CuriosidadeModel.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Curiosidade não encontrada.' });
    }

    CuriosidadeModel.remove(id);
    return res.status(204).send();
  },
};

module.exports = CuriosidadeController;
