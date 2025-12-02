const db = require('../db/connection');

class Cliente {
  // Obtener todos los clientes
  static getAll(callback) {
    const query = 'SELECT * FROM clientes';
    db.query(query, callback);
  }

  // Obtener cliente por ID
  static getById(id, callback) {
    const query = 'SELECT * FROM clientes WHERE id = ?';
    db.query(query, [id], callback);
  }

  // Crear nuevo cliente
  static create(data, callback) {
    const { nombre, documento_identidad, direccion, telefono } = data;
    const query = 'INSERT INTO clientes (nombre, documento_identidad, direccion, telefono) VALUES (?, ?, ?, ?)';
    db.query(query, [nombre, documento_identidad, direccion, telefono], callback);
  }

  // Actualizar cliente
  static update(id, data, callback) {
    const { nombre, documento_identidad, direccion, telefono } = data;
    const query = 'UPDATE clientes SET nombre=?, documento_identidad=?, direccion=?, telefono=? WHERE id=?';
    db.query(query, [nombre, documento_identidad, direccion, telefono, id], callback);
  }

  // Eliminar cliente
  static delete(id, callback) {
    const query = 'DELETE FROM clientes WHERE id=?';
    db.query(query, [id], callback);
  }

  // Verificar si documento existe
  static existsByDocumento(documento, callback) {
    const query = 'SELECT id FROM clientes WHERE documento_identidad = ?';
    db.query(query, [documento], callback);
  }
}

module.exports = Cliente;
