// Modelo de usuario: operaciones con la tabla users
import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

class User {
    // Crear un nuevo usuario con contraseña hasheada
    static async create({ username, email, password, role = 'client' }) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = `
            INSERT INTO users (username, email, password_hash, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id, username, email, role, created_at
        `;
        const values = [username, email, hashedPassword, role];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Buscar usuario por email
    static async findByEmail(email) {
        const query = 'SELECT * FROM users WHERE email = $1';
        const result = await pool.query(query, [email]);
        return result.rows[0];
    }

    // Buscar usuario por username
    static async findByUsername(username) {
        const query = 'SELECT * FROM users WHERE username = $1';
        const result = await pool.query(query, [username]);
        return result.rows[0];
    }

    // Buscar usuario por ID
    static async findById(id) {
        const query = 'SELECT id, username, email, role, created_at FROM users WHERE id = $1';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Verificar contraseña
    static async comparePassword(plainPassword, hashedPassword) {
        return bcrypt.compare(plainPassword, hashedPassword);
    }

    // Obtener estadísticas del usuario (cantidad de productos creados)
    static async getStats(userId) {
        const query = `
            SELECT 
                u.id,
                u.username,
                COUNT(p.id) AS product_count
            FROM users u
            LEFT JOIN products p ON u.id = p.created_by
            WHERE u.id = $1
            GROUP BY u.id, u.username
        `;
        const result = await pool.query(query, [userId]);
        return result.rows[0] || { id: userId, username: null, product_count: 0 };
    }
}

export default User;