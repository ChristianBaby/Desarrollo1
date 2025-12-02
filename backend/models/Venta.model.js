const db = require('../db/connection');

class Venta {
  // Obtener todas las ventas con información relacionada
  static getAll(callback) {
    const query = `
      SELECT v.*, c.nombre as cliente_nombre, u.nombre as usuario_nombre 
      FROM ventas v
      INNER JOIN clientes c ON v.cliente_id = c.id
      INNER JOIN usuarios u ON v.usuario_id = u.id
      ORDER BY v.fecha DESC
    `;
    db.query(query, callback);
  }

  // Obtener venta por ID
  static getById(id, callback) {
    const query = `
      SELECT v.*, c.nombre as cliente_nombre, u.nombre as usuario_nombre 
      FROM ventas v
      INNER JOIN clientes c ON v.cliente_id = c.id
      INNER JOIN usuarios u ON v.usuario_id = u.id
      WHERE v.id = ?
    `;
    db.query(query, [id], callback);
  }

  // Obtener detalles de una venta
  static getDetalles(ventaId, callback) {
    const query = `
      SELECT dv.*, p.nombre as producto_nombre
      FROM detalle_ventas dv
      INNER JOIN productos p ON dv.producto_id = p.id
      WHERE dv.venta_id = ?
    `;
    db.query(query, [ventaId], callback);
  }

  // Crear nueva venta
  static create(data, callback) {
    const { cliente_id, usuario_id, total } = data;
    const query = 'INSERT INTO ventas (cliente_id, usuario_id, total) VALUES (?, ?, ?)';
    db.query(query, [cliente_id, usuario_id, total], callback);
  }

  // Crear detalle de venta
  static createDetalle(data, callback) {
    const { venta_id, producto_id, cantidad, precio_unitario, subtotal } = data;
    const query = 'INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [venta_id, producto_id, cantidad, precio_unitario, subtotal], callback);
  }

  // Eliminar venta
  static delete(id, callback) {
    const query = 'DELETE FROM ventas WHERE id=?';
    db.query(query, [id], callback);
  }

  // Eliminar detalles de venta
  static deleteDetalles(ventaId, callback) {
    const query = 'DELETE FROM detalle_ventas WHERE venta_id=?';
    db.query(query, [ventaId], callback);
  }
}

module.exports = Venta;
