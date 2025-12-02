const Producto = require('../models/Producto.model');

// Obtener todos los productos
exports.getAll = (req, res) => {
  Producto.getAll((err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al obtener productos',
        error: err.message
      });
    }
    res.json({
      success: true,
      data: results,
      total: results.length
    });
  });
};

// Obtener producto por ID
exports.getById = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  Producto.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al obtener producto',
        error: err.message
      });
    }
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Producto no encontrado'
      });
    }
    res.json({
      success: true,
      data: results[0]
    });
  });
};

// Crear nuevo producto
exports.create = (req, res) => {
  const { nombre, precio, stock } = req.body;

  // Validaciones
  if (!nombre || precio === undefined || stock === undefined) {
    return res.status(400).json({
      success: false,
      mensaje: 'Todos los campos son requeridos (nombre, precio, stock)'
    });
  }

  // Validar que precio y stock sean números
  if (isNaN(precio) || isNaN(stock)) {
    return res.status(400).json({
      success: false,
      mensaje: 'Precio y stock deben ser números'
    });
  }

  // Validar que precio y stock sean positivos
  if (precio < 0 || stock < 0) {
    return res.status(400).json({
      success: false,
      mensaje: 'Precio y stock deben ser valores positivos'
    });
  }

  // Crear el producto
  Producto.create({ nombre, precio, stock }, (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al crear producto',
        error: err.message
      });
    }
    res.status(201).json({
      success: true,
      mensaje: 'Producto creado exitosamente',
      data: {
        id: result.insertId,
        nombre,
        precio: parseFloat(precio),
        stock: parseInt(stock)
      }
    });
  });
};

// Actualizar producto
exports.update = (req, res) => {
  const { id } = req.params;
  const { nombre, precio, stock } = req.body;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  // Validaciones
  if (!nombre || precio === undefined || stock === undefined) {
    return res.status(400).json({
      success: false,
      mensaje: 'Todos los campos son requeridos (nombre, precio, stock)'
    });
  }

  // Validar que precio y stock sean números
  if (isNaN(precio) || isNaN(stock)) {
    return res.status(400).json({
      success: false,
      mensaje: 'Precio y stock deben ser números'
    });
  }

  // Validar que precio y stock sean positivos
  if (precio < 0 || stock < 0) {
    return res.status(400).json({
      success: false,
      mensaje: 'Precio y stock deben ser valores positivos'
    });
  }

  // Verificar que el producto existe
  Producto.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar producto',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Producto no encontrado'
      });
    }

    // Actualizar el producto
    Producto.update(id, { nombre, precio, stock }, (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          mensaje: 'Error al actualizar producto',
          error: err.message
        });
      }
      res.json({
        success: true,
        mensaje: 'Producto actualizado exitosamente',
        data: {
          id: parseInt(id),
          nombre,
          precio: parseFloat(precio),
          stock: parseInt(stock)
        }
      });
    });
  });
};

// Eliminar producto
exports.delete = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  // Verificar que el producto existe
  Producto.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar producto',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Producto no encontrado'
      });
    }

    // Eliminar el producto
    Producto.delete(id, (err) => {
      if (err) {
        // Verificar si hay restricción de clave foránea
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(409).json({
            success: false,
            mensaje: 'No se puede eliminar el producto porque tiene ventas asociadas'
          });
        }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al eliminar producto',
          error: err.message
        });
      }
      res.json({
        success: true,
        mensaje: 'Producto eliminado exitosamente'
      });
    });
  });
};
