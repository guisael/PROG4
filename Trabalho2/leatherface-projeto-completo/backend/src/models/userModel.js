const db = require('../config/db');

const UserModel = {
  findByUsername(username) {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  findById(id) {
    return db.prepare('SELECT id, username, created_at FROM users WHERE id = ?').get(id);
  },

  create({ username, passwordHash }) {
    const stmt = db.prepare(
      'INSERT INTO users (username, password_hash) VALUES (?, ?)'
    );
    const info = stmt.run(username, passwordHash);
    return this.findById(info.lastInsertRowid);
  },

  count() {
    return db.prepare('SELECT COUNT(*) as total FROM users').get().total;
  },
};

module.exports = UserModel;
