// Modelo de mensaje: operaciones con la tabla messages
import pool from '../config/database.js';

class Message {
    // Guardar un nuevo mensaje
    static async save({ userId, username, content }) {
        const query = `
            INSERT INTO messages (user_id, username, content)
            VALUES ($1, $2, $3)
            RETURNING id, user_id, username, content, created_at
        `;
        const values = [userId, username, content];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Obtener los últimos N mensajes (por defecto 10)
    static async getLastMessages(limit = 10) {
        const query = `
            SELECT id, user_id, username, content, created_at
            FROM messages
            ORDER BY created_at DESC
            LIMIT $1
        `;
        const result = await pool.query(query, [limit]);
        // Devolver en orden cronológico (del más antiguo al más reciente)
        return result.rows.reverse();
    }

    // Obtener todos los mensajes (para administración)
    static async getAll() {
        const query = `
            SELECT id, user_id, username, content, created_at
            FROM messages
            ORDER BY created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Eliminar un mensaje
    static async delete(id) {
        const query = 'DELETE FROM messages WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }
}

export default Message;