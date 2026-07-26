// Controlador para usuarios
import User from '../models/User.js';

export const userController = {
    // Obtener estadísticas del usuario autenticado
    async getStats(req, res) {
        try {
            const userId = req.user.id;
            const stats = await User.getStats(userId);

            if (!stats) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            res.json({
                id: stats.id,
                username: stats.username,
                productCount: parseInt(stats.product_count) || 0
            });

        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            res.status(500).json({ 
                error: 'Error al obtener estadísticas' 
            });
        }
    },

    // Obtener perfil del usuario autenticado
    async getProfile(req, res) {
        try {
            const userId = req.user.id;
            const user = await User.findById(userId);

            if (!user) {
                return res.status(404).json({ 
                    error: 'Usuario no encontrado' 
                });
            }

            const stats = await User.getStats(userId);

            res.json({
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    created_at: user.created_at
                },
                stats: {
                    productCount: parseInt(stats?.product_count) || 0
                }
            });

        } catch (error) {
            console.error('Error al obtener perfil:', error);
            res.status(500).json({ 
                error: 'Error al obtener perfil' 
            });
        }
    }
};

export default userController;