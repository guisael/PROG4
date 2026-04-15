const db = require('../config/db');

const CuriosidadeModel = {
  findAll() {
    return db
      .prepare('SELECT * FROM curiosidades ORDER BY ordem ASC, id ASC')
      .all();
  },

  findById(id) {
    return db.prepare('SELECT * FROM curiosidades WHERE id = ?').get(id);
  },

  create({ titulo, conteudo, imagem, ordem }) {
    const stmt = db.prepare(`
      INSERT INTO curiosidades (titulo, conteudo, imagem, ordem)
      VALUES (?, ?, ?, ?)
    `);
    const info = stmt.run(titulo, conteudo, imagem || null, ordem ?? 0);
    return this.findById(info.lastInsertRowid);
  },

  update(id, { titulo, conteudo, imagem, ordem }) {
    const existing = this.findById(id);
    if (!existing) return null;

    const stmt = db.prepare(`
      UPDATE curiosidades
      SET titulo = ?, conteudo = ?, imagem = ?, ordem = ?, updated_at = datetime('now')
      WHERE id = ?
    `);
    stmt.run(
      titulo ?? existing.titulo,
      conteudo ?? existing.conteudo,
      imagem !== undefined ? imagem : existing.imagem,
      ordem !== undefined ? ordem : existing.ordem,
      id
    );
    return this.findById(id);
  },

  remove(id) {
    const info = db.prepare('DELETE FROM curiosidades WHERE id = ?').run(id);
    return info.changes > 0;
  },
};

module.exports = CuriosidadeModel;
