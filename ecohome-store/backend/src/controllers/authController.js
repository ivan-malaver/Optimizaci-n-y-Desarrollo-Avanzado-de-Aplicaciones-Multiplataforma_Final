// Controlador para los endpoints de autenticación
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export const authController = {
    // Registro de nuevo usuario
    async signup(req, res) {
        try {
            const { username, email, password, role } = req.body;

            // Validaciones básicas
            if (!username || !email || !password) {
                return res.status(400).json({ 
                    error: 'Todos los campos son obligatorios' 
                });
            }

            // Verificar si el usuario ya existe por email
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ 
                    error: 'El email ya está registrado' 
                });
            }

            // Verificar si el username ya existe
            const existingUsername = await User.findByUsername(username);
            if (existingUsername) {
                return res.status(400).json({ 
                    error: 'El nombre de usuario ya está registrado' 
                });
            }

            // Crear el usuario
            const newUser = await User.create({ username, email, password, role });

            // Generar token JWT
            const token = jwt.sign(
                { 
                    id: newUser.id, 
                    username: newUser.username, 
                    email: newUser.email, 
                    role: newUser.role 
                },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );

            res.status(201).json({
                message: 'Usuario creado exitosamente',
                user: newUser,
                token
            });

        } catch (error) {
            console.error('Error en signup:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        }
    },

    // Inicio de sesión
    async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ 
                    error: 'Email y contraseña son obligatorios' 
                });
            }

            // Buscar usuario por email
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(401).json({ 
                    error: 'Credenciales inválidas' 
                });
            }

            // Verificar contraseña
            const isPasswordValid = await User.comparePassword(password, user.password_hash);
            if (!isPasswordValid) {
                return res.status(401).json({ 
                    error: 'Credenciales inválidas' 
                });
            }

            // Generar JWT
            const token = jwt.sign(
                {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );

            // Obtener estadísticas del usuario
            const stats = await User.getStats(user.id);

            res.json({
                message: 'Login exitoso',
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    productCount: stats?.product_count || 0
                }
            });

        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({ 
                error: 'Error interno del servidor' 
            });
        }
    }
};

export default authController;