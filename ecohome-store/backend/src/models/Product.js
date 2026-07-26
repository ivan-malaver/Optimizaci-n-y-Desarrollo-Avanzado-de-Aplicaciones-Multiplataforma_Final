// Modelo de producto: operaciones con la tabla products
import pool from '../config/database.js';

class Product {
    // Obtener todos los productos con información del creador
    static async getAll() {
        const query = `
            SELECT 
                p.*,
                u.username AS creator_username,
                u.email AS creator_email
            FROM products p
            LEFT JOIN users u ON p.created_by = u.id
            ORDER BY p.created_at DESC
        `;
        const result = await pool.query(query);
        return result.rows;
    }

    // Obtener un producto por ID con información del creador
    static async getById(id) {
        const query = `
            SELECT 
                p.*,
                u.username AS creator_username,
                u.email AS creator_email
            FROM products p
            LEFT JOIN users u ON p.created_by = u.id
            WHERE p.id = $1
        `;
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Crear un nuevo producto
    static async create({ name, price, description, created_by }) {
        const query = `
            INSERT INTO products (name, price, description, created_by)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
        const values = [name, price, description, created_by];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Actualizar un producto
    static async update(id, { name, price, description }) {
        const query = `
            UPDATE products 
            SET name = $1, price = $2, description = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *
        `;
        const values = [name, price, description, id];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    // Eliminar un producto
    static async delete(id) {
        const query = 'DELETE FROM products WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);
        return result.rows[0];
    }

    // Contar productos de un usuario
    static async countByUser(userId) {
        const query = 'SELECT COUNT(*) AS count FROM products WHERE created_by = $1';
        const result = await pool.query(query, [userId]);
        return parseInt(result.rows[0].count);
    }
}

export default Product;