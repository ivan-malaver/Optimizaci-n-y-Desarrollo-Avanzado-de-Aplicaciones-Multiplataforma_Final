// Rutas para autenticación
import express from 'express';
import authController from '../controllers/authController.js';

const router = express.Router();

// POST /auth/signup - Registro de usuario
router.post('/signup', authController.signup);

// POST /auth/login - Inicio de sesión
router.post('/login', authController.login);

export default router;