const express = require('express');
const router = express.Router();
const clientesController = require('../controllers/clientes.controller');

// Rutas de clientes
router.get('/', clientesController.getAll);
router.get('/:id', clientesController.getById);
router.post('/', clientesController.create);
router.put('/:id', clientesController.update);
router.delete('/:id', clientesController.delete);

module.exports = router;
