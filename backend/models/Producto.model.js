const db = require('../db/connection');

class Producto {
  // Obtener todos los productos
  static getAll(callback) {
    const query = 'SELECT * FROM productos';
    db.query(query, callback);
  }

  // Obtener producto por ID
  static getById(id, callback) {
    const query = 'SELECT * FROM productos WHERE id = ?';
    db.query(query, [id], callback);
  }

  // Crear nuevo producto
  static create(data, callback) {
    const { nombre, precio, stock } = data;
    const query = 'INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)';
    db.query(query, [nombre, precio, stock], callback);
  }

  // Actualizar producto
  static update(id, data, callback) {
    const { nombre, precio, stock } = data;
    const query = 'UPDATE productos SET nombre=?, precio=?, stock=? WHERE id=?';
    db.query(query, [nombre, precio, stock, id], callback);
  }

  // Eliminar producto
  static delete(id, callback) {
    const query = 'DELETE FROM productos WHERE id=?';
    db.query(query, [id], callback);
  }

  // Actualizar stock
  static updateStock(id, cantidad, callback) {
    const query = 'UPDATE productos SET stock = stock - ? WHERE id = ?';
    db.query(query, [cantidad, id], callback);
  }

  // Restaurar stock
  static restoreStock(id, cantidad, callback) {
    const query = 'UPDATE productos SET stock = stock + ? WHERE id = ?';
    db.query(query, [cantidad, id], callback);
  }

  // Verificar stock disponible
  static checkStock(id, callback) {
    const query = 'SELECT stock FROM productos WHERE id = ?';
    db.query(query, [id], callback);
  }
}

module.exports = Producto;
