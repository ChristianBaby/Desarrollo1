const db = require('../db/connection');

class Usuario {
  // Obtener todos los usuarios
  static getAll(callback) {
    const query = 'SELECT id, nombre, email FROM usuarios';
    db.query(query, callback);
  }

  // Obtener usuario por ID
  static getById(id, callback) {
    const query = 'SELECT id, nombre, email FROM usuarios WHERE id = ?';
    db.query(query, [id], callback);
  }

  // Crear nuevo usuario
  static create(data, callback) {
    const { nombre, email, password } = data;
    const query = 'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)';
    db.query(query, [nombre, email, password], callback);
  }

  // Actualizar usuario
  static update(id, data, callback) {
    const { nombre, email, password } = data;
    const query = 'UPDATE usuarios SET nombre=?, email=?, password=? WHERE id=?';
    db.query(query, [nombre, email, password, id], callback);
  }

  // Eliminar usuario
  static delete(id, callback) {
    const query = 'DELETE FROM usuarios WHERE id=?';
    db.query(query, [id], callback);
  }

  // Verificar si email existe
  static existsByEmail(email, callback) {
    const query = 'SELECT id FROM usuarios WHERE email = ?';
    db.query(query, [email], callback);
  }
}

module.exports = Usuario;
