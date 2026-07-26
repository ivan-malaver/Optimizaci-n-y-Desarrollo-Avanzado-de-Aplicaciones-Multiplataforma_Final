// Punto de entrada principal del servidor
import express from 'express';
import cors from 'cors';
import http from 'http';
import dotenv from 'dotenv';

// Importar módulos
import { initSocket } from './config/socket.js';
import { configureSocket } from './sockets/socketHandler.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

// Inicializar Express
const app = express();
const PORT = parseInt(process.env.PORT) || 3000;

// Middlewares
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:4000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =============================================
// RUTAS HTTP
// =============================================

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: '🚀 API de EcoHome Store funcionando',
        version: '1.0.0',
        endpoints: {
            auth: '/auth/signup, /auth/login',
            products: '/products (GET, POST, PUT, DELETE)',
            users: '/users/me/stats, /users/me/profile'
        }
    });
});

// Rutas de autenticación
app.use('/auth', authRoutes);

// Rutas de productos
app.use('/products', productRoutes);

// Rutas de usuarios
app.use('/users', userRoutes);

// =============================================
// SERVIDOR HTTP Y SOCKET.IO
// =============================================

// Crear servidor HTTP
const server = http.createServer(app);

// Inicializar Socket.IO
const io = initSocket(server);

// Configurar eventos de Socket.IO
configureSocket(io);

// =============================================
// INICIAR SERVIDOR
// =============================================

server.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📡 Socket.IO disponible en el mismo puerto`);
    console.log(`🔒 JWT Secret: ${process.env.JWT_SECRET ? '✅ Configurado' : '❌ No configurado'}`);
});

// Manejo de errores no capturados
process.on('unhandledRejection', (error) => {
    console.error('Error no capturado:', error);
});