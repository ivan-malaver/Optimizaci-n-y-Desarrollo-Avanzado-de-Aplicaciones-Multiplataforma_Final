// Rutas para productos
import express from 'express';
import productController from '../controllers/productController.js';
import { authJWT } from '../middleware/auth.js';
import { authorizeRole } from '../middleware/role.js';

const router = express.Router();

// GET /products - Obtener todos los productos (público)
router.get('/', productController.getAll);

// GET /products/:id - Obtener un producto por ID (público)
router.get('/:id', productController.getById);

// POST /products - Crear un producto (requiere autenticación)
router.post('/', authJWT, productController.create);

// PUT /products/:id - Actualizar un producto (requiere autenticación)
router.put('/:id', authJWT, productController.update);

// DELETE /products/:id - Eliminar un producto (requiere autenticación)
router.delete('/:id', authJWT, productController.delete);

export default router;