// Middleware para verificar tokens JWT
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

export const authJWT = (req, res, next) => {
    // Obtener el token del header Authorization
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ 
            error: 'Token no proporcionado' 
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Inyectar la información del usuario en la request
        next();
    } catch (error) {
        return res.status(401).json({ 
            error: 'Token inválido o expirado' 
        });
    }
};

// Middleware para verificar el token en Socket.IO
export const verifySocketToken = (token) => {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded;
    } catch (error) {
        return null;
    }
};

export default authJWT;