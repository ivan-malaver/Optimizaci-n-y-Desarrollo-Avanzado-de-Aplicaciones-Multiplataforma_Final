// Rutas para usuarios
import express from 'express';
import userController from '../controllers/userController.js';
import { authJWT } from '../middleware/auth.js';

const router = express.Router();

// GET /users/me/stats - Obtener estadísticas del usuario autenticado
router.get('/me/stats', authJWT, userController.getStats);

// GET /users/me/profile - Obtener perfil del usuario autenticado
router.get('/me/profile', authJWT, userController.getProfile);

export default router;