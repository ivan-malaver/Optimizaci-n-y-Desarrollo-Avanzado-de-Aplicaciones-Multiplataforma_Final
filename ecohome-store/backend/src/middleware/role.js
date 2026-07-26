// Middleware para autorización por roles
export const authorizeRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                error: 'No autenticado' 
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                error: 'Permisos insuficientes. Se requiere rol: ' + allowedRoles.join(' o ') 
            });
        }

        next();
    };
};

// Middleware para verificar que el usuario es admin
export const isAdmin = authorizeRole(['admin']);

// Middleware para verificar que el usuario es admin o el creador del recurso
export const isAdminOrCreator = (getResourceUserId) => {
    return async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                error: 'No autenticado' 
            });
        }

        // Si es admin, permitir
        if (req.user.role === 'admin') {
            return next();
        }

        // Si no es admin, verificar que es el creador
        try {
            const resourceUserId = await getResourceUserId(req);
            if (req.user.id === resourceUserId) {
                return next();
            }
            return res.status(403).json({ 
                error: 'Permisos insuficientes' 
            });
        } catch (error) {
            return res.status(500).json({ 
                error: 'Error al verificar permisos' 
            });
        }
    };
};

export default authorizeRole;