const Venta = require('../models/Venta.model');
const Producto = require('../models/Producto.model');

// Obtener todas las ventas
exports.getAll = (req, res) => {
  Venta.getAll((err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al obtener ventas',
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

// Obtener venta por ID con sus detalles
exports.getById = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  Venta.getById(id, (err, ventaResults) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al obtener venta',
        error: err.message
      });
    }

    if (ventaResults.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Venta no encontrada'
      });
    }

    // Obtener los detalles de la venta
    Venta.getDetalles(id, (err, detalleResults) => {
      if (err) {
        return res.status(500).json({
          success: false,
          mensaje: 'Error al obtener detalles de venta',
          error: err.message
        });
      }

      const venta = ventaResults[0];
      venta.detalles = detalleResults;

      res.json({
        success: true,
        data: venta
      });
    });
  });
};

// Crear nueva venta con sus detalles
exports.create = (req, res) => {
  const { cliente_id, usuario_id, detalles } = req.body;

  // Validaciones
  if (!cliente_id || !usuario_id || !detalles || !Array.isArray(detalles)) {
    return res.status(400).json({
      success: false,
      mensaje: 'Los campos cliente_id, usuario_id y detalles (array) son requeridos'
    });
  }

  if (detalles.length === 0) {
    return res.status(400).json({
      success: false,
      mensaje: 'Debe incluir al menos un detalle de venta'
    });
  }

  // Validar cada detalle
  for (let i = 0; i < detalles.length; i++) {
    const detalle = detalles[i];
    if (!detalle.producto_id || !detalle.cantidad || !detalle.precio_unitario) {
      return res.status(400).json({
        success: false,
        mensaje: `Detalle ${i + 1}: producto_id, cantidad y precio_unitario son requeridos`
      });
    }
    if (detalle.cantidad <= 0 || detalle.precio_unitario < 0) {
      return res.status(400).json({
        success: false,
        mensaje: `Detalle ${i + 1}: cantidad debe ser mayor a 0 y precio_unitario no puede ser negativo`
      });
    }
  }

  // Calcular el total
  let total = 0;
  detalles.forEach(detalle => {
    total += detalle.cantidad * detalle.precio_unitario;
  });

  // Crear la venta
  Venta.create({ cliente_id, usuario_id, total }, (err, result) => {
    if (err) {
      if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(404).json({
          success: false,
          mensaje: 'Cliente o usuario no encontrado'
        });
      }
      return res.status(500).json({
        success: false,
        mensaje: 'Error al crear venta',
        error: err.message
      });
    }

    const venta_id = result.insertId;
    let completados = 0;
    let erroresStock = [];

    // Insertar cada detalle y actualizar stock
    detalles.forEach((detalle, index) => {
      const subtotal = detalle.cantidad * detalle.precio_unitario;

      // Primero verificar el stock disponible
      Producto.checkStock(detalle.producto_id, (err, stockResults) => {
        if (err) {
          erroresStock.push(`Producto ${detalle.producto_id}: Error al verificar stock`);
          completados++;
          checkCompletion();
          return;
        }

        if (stockResults.length === 0) {
          erroresStock.push(`Producto ${detalle.producto_id} no encontrado`);
          completados++;
          checkCompletion();
          return;
        }

        const stockDisponible = stockResults[0].stock;
        if (stockDisponible < detalle.cantidad) {
          erroresStock.push(`Producto ${detalle.producto_id}: Stock insuficiente (disponible: ${stockDisponible}, solicitado: ${detalle.cantidad})`);
          completados++;
          checkCompletion();
          return;
        }

        // Insertar detalle de venta
        Venta.createDetalle({
          venta_id,
          producto_id: detalle.producto_id,
          cantidad: detalle.cantidad,
          precio_unitario: detalle.precio_unitario,
          subtotal
        }, (err) => {
          if (err) {
            erroresStock.push(`Error al insertar detalle del producto ${detalle.producto_id}`);
            completados++;
            checkCompletion();
            return;
          }

          // Actualizar stock del producto
          Producto.updateStock(detalle.producto_id, detalle.cantidad, (err) => {
            if (err) {
              erroresStock.push(`Error al actualizar stock del producto ${detalle.producto_id}`);
            }
            completados++;
            checkCompletion();
          });
        });
      });
    });

    function checkCompletion() {
      if (completados === detalles.length) {
        if (erroresStock.length > 0) {
          // Si hubo errores, eliminar la venta creada
          Venta.delete(venta_id, () => {
            return res.status(400).json({
              success: false,
              mensaje: 'Error al procesar la venta',
              errores: erroresStock
            });
          });
        } else {
          res.status(201).json({
            success: true,
            mensaje: 'Venta creada exitosamente',
            data: {
              id: venta_id,
              cliente_id,
              usuario_id,
              total,
              detalles: detalles.length
            }
          });
        }
      }
    }
  });
};

// Eliminar venta
exports.delete = (req, res) => {
  const { id } = req.params;

  // Validar que el ID sea un número
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      mensaje: 'ID inválido'
    });
  }

  // Verificar que la venta existe
  Venta.getById(id, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        mensaje: 'Error al verificar venta',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        mensaje: 'Venta no encontrada'
      });
    }

    // Obtener los detalles para restaurar el stock
    Venta.getDetalles(id, (err, detalles) => {
      if (err) {
        return res.status(500).json({
          success: false,
          mensaje: 'Error al obtener detalles de venta',
          error: err.message
        });
      }

      if (detalles.length === 0) {
        // Si no hay detalles, eliminar directamente la venta
        Venta.delete(id, (err) => {
          if (err) {
            return res.status(500).json({
              success: false,
              mensaje: 'Error al eliminar venta',
              error: err.message
            });
          }
          res.json({
            success: true,
            mensaje: 'Venta eliminada exitosamente'
          });
        });
      } else {
        // Restaurar stock de cada producto
        let completados = 0;
        detalles.forEach(detalle => {
          Producto.restoreStock(detalle.producto_id, detalle.cantidad, (err) => {
            if (err) {
              return res.status(500).json({
                success: false,
                mensaje: 'Error al restaurar stock',
                error: err.message
              });
            }

            completados++;
            if (completados === detalles.length) {
              // Eliminar los detalles
              Venta.deleteDetalles(id, (err) => {
                if (err) {
                  return res.status(500).json({
                    success: false,
                    mensaje: 'Error al eliminar detalles de venta',
                    error: err.message
                  });
                }

                // Eliminar la venta
                Venta.delete(id, (err) => {
                  if (err) {
                    return res.status(500).json({
                      success: false,
                      mensaje: 'Error al eliminar venta',
                      error: err.message
                    });
                  }
                  res.json({
                    success: true,
                    mensaje: 'Venta eliminada exitosamente y stock restaurado'
                  });
                });
              });
            }
          });
        });
      }
    });
  });
};
