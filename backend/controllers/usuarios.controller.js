const Usuario = require('../models/Usuario.model');

// Obtener todos los usuarios
exports.getAll = (req, res) => {
  Usuario.getAll((err, results) => {
    if (err) {
      return res.status(500).json({ 
        success: false,
        mensaje: 'Error al obtener usuarios',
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

// Obtener usuario por ID
exports.getById = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  Usuario.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al obtener usuario',
        error: err.message
      });
    }
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Usuario no encontrado'
      });
    }
    res.json({
      success: true,
      data: results[0]
    });
  });
};

// Crear nuevo usuario
exports.create = (req, res) => {
  const { nombre, email, password } = req.body;

  // Validaciones
  if (!nombre || !email || !password) {
    return res.status(400).json({
      success: false,
      mensaje: 'Todos los campos son requeridos (nombre, email, password)'
    });
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      mensaje: 'Formato de email inválido'
    });
  }

  // Validar longitud de contraseña
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      mensaje: 'La contraseña debe tener al menos 6 caracteres'
    });
  }

  // Verificar si el email ya existe
  Usuario.existsByEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar email',
        error: err.message
      });
    }

    if (results.length > 0) {
      return res.status(409).json({
        success: false,
        mensaje: 'El email ya está registrado'
      });
    }

    // Crear el usuario
    Usuario.create({ nombre, email, password }, (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({
            success: false,
            mensaje: 'El email ya está registrado'
          });
        }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al crear usuario',
          error: err.message
        });
      }
      res.status(201).json({
        success: true,
        mensaje: 'Usuario creado exitosamente',
        data: {
          id: result.insertId,
          nombre,
          email
        }
      });
    });
  });
};

// Actualizar usuario
exports.update = (req, res) => {
  const { id } = req.params;
  const { nombre, email, password } = req.body;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  // Validaciones
  if (!nombre || !email || !password) {
    return res.status(400).json({
      success: false,
      mensaje: 'Todos los campos son requeridos (nombre, email, password)'
    });
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      mensaje: 'Formato de email inválido'
    });
  }

  // Validar longitud de contraseña
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      mensaje: 'La contraseña debe tener al menos 6 caracteres'
    });
  }

  // Verificar que el usuario existe
  Usuario.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar usuario',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Usuario no encontrado'
      });
    }

    // Actualizar el usuario
    Usuario.update(id, { nombre, email, password }, (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({
            success: false,
            mensaje: 'El email ya está registrado por otro usuario'
          });
        }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al actualizar usuario',
          error: err.message
        });
      }
      res.json({
        success: true,
        mensaje: 'Usuario actualizado exitosamente',
        data: {
          id: parseInt(id),
          nombre,
          email
        }
      });
    });
  });
};

// Eliminar usuario
exports.delete = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  // Verificar que el usuario existe
  Usuario.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar usuario',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Usuario no encontrado'
      });
    }

    // Eliminar el usuario
    Usuario.delete(id, (err) => {
      if (err) {
        // Verificar si hay restricción de clave foránea
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(409).json({
            success: false,
            mensaje: 'No se puede eliminar el usuario porque tiene ventas asociadas'
          });
        }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al eliminar usuario',
          error: err.message
        });
      }
      res.json({
        success: true,
        mensaje: 'Usuario eliminado exitosamente'
      });
    });
  });
};
