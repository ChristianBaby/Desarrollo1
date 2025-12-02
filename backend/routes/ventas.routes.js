const express = require('express');
const router = express.Router();
const ventasController = require('../controllers/ventas.controller');

// Rutas de ventas
router.get('/', ventasController.getAll);
router.get('/:id', ventasController.getById);
router.post('/', ventasController.create);
router.delete('/:id', ventasController.delete);

module.exports = router;
