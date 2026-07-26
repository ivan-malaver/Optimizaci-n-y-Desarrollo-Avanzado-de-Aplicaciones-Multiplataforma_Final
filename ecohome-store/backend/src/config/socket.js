// Configuración del servidor Socket.IO
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

let io = null;

export const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:4000'],
            methods: ['GET', 'POST'],
            credentials: true
        },
        transports: ['websocket', 'polling']
    });

    // Middleware de autenticación para Socket.IO
    io.use((socket, next) => {
        const token = socket.handshake.auth.token;
        
        if (!token) {
            const err = new Error('Autenticación requerida');
            err.data = { type: 'unauthorized' };
            return next(err);
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.user = decoded;
            next();
        } catch (error) {
            const err = new Error('Token inválido o expirado');
            err.data = { type: 'unauthorized' };
            next(err);
        }
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error('Socket.IO no ha sido inicializado');
    }
    return io;
};