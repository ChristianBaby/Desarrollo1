const Cliente = require('../models/Cliente.model');

// Obtener todos los clientes
exports.getAll = (req, res) => {
  Cliente.getAll((err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al obtener clientes',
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

// Obtener cliente por ID
exports.getById = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  Cliente.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al obtener cliente',
        error: err.message
      });
    }
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Cliente no encontrado'
      });
    }
    res.json({
      success: true,
      data: results[0]
    });
  });
};

// Crear nuevo cliente
exports.create = (req, res) => {
  const { nombre, documento_identidad, direccion, telefono } = req.body;

  // Validaciones
  if (!nombre || !documento_identidad) {
    return res.status(400).json({
      success: false,
      mensaje: 'Los campos nombre y documento_identidad son requeridos'
    });
  }

  // Validar que el documento tenga formato válido (solo números/letras)
  if (documento_identidad.length < 5) {
    return res.status(400).json({
      success: false,
      mensaje: 'El documento de identidad debe tener al menos 5 caracteres'
    });
  }

  // Verificar si el documento ya existe
  Cliente.existsByDocumento(documento_identidad, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar documento',
        error: err.message
      });
    }

    if (results.length > 0) {
      return res.status(409).json({
        success: false,
        mensaje: 'El documento de identidad ya está registrado'
      });
    }

    // Crear el cliente
    Cliente.create({ nombre, documento_identidad, direccion, telefono }, (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({
            success: false,
            mensaje: 'El documento de identidad ya está registrado'
          });
        }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al crear cliente',
          error: err.message
        });
      }
      res.status(201).json({
        success: true,
        mensaje: 'Cliente creado exitosamente',
        data: {
          id: result.insertId,
          nombre,
          documento_identidad,
          direccion,
          telefono
        }
      });
    });
  });
};

// Actualizar cliente
exports.update = (req, res) => {
  const { id } = req.params;
  const { nombre, documento_identidad, direccion, telefono } = req.body;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  // Validaciones
  if (!nombre || !documento_identidad) {
    return res.status(400).json({
      success: false,
      mensaje: 'Los campos nombre y documento_identidad son requeridos'
    });
  }

  // Validar que el documento tenga formato válido
  if (documento_identidad.length < 5) {
    return res.status(400).json({
      success: false,
      mensaje: 'El documento de identidad debe tener al menos 5 caracteres'
    });
  }

  // Verificar que el cliente existe
  Cliente.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar cliente',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Cliente no encontrado'
      });
    }

    // Actualizar el cliente
    Cliente.update(id, { nombre, documento_identidad, direccion, telefono }, (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({
            success: false,
            mensaje: 'El documento de identidad ya está registrado por otro cliente'
          });
        }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al actualizar cliente',
          error: err.message
        });
      }
      res.json({
        success: true,
        mensaje: 'Cliente actualizado exitosamente',
        data: {
          id: parseInt(id),
          nombre,
          documento_identidad,
          direccion,
          telefono
        }
      });
    });
  });
};

// Eliminar cliente
exports.delete = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  // Verificar que el cliente existe
  Cliente.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar cliente',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Cliente no encontrado'
      });
    }

    // Eliminar el cliente
    Cliente.delete(id, (err) => {
      if (err) {
        // Verificar si hay restricción de clave foránea
        if (err.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(409).json({
            success: false,
            mensaje: 'No se puede eliminar el cliente porque tiene ventas asociadas'
          });
        }
        return res.status(500).json({
          success: false,
          mensaje: 'Error al eliminar cliente',
          error: err.message
        });
      }
      res.json({
        success: true,
        mensaje: 'Cliente eliminado exitosamente'
      });
    });
  });
};
