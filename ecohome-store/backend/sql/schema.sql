-- =============================================
-- ECOHOME STORE - SCHEMA DE BASE DE DATOS
-- =============================================

-- Eliminar tablas si existen (para desarrollo)
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =============================================
-- TABLA: users
-- =============================================
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'client' CHECK (role IN ('admin', 'client')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- TABLA: products
-- =============================================
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price > 0),
    description TEXT,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- TABLA: messages (para el chat)
-- =============================================
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    username VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- ÍNDICES PARA MEJORAR RENDIMIENTO
-- =============================================
CREATE INDEX idx_products_created_by ON products(created_by);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_messages_user_id ON messages(user_id);

-- =============================================
-- DATOS DE PRUEBA
-- =============================================

-- Usuario Admin (contraseña: admin123)
INSERT INTO users (username, email, password_hash, role) 
VALUES (
    'admin',
    'admin@ecohome.com',
    '$2a$10$5tWY5xY5xY5xY5xY5xY5xO5xY5xY5xY5xY5xY5xY5xY5xY5xY5x',
    'admin'
) ON CONFLICT (email) DO NOTHING;

-- Usuario Cliente (contraseña: cliente123)
INSERT INTO users (username, email, password_hash, role) 
VALUES (
    'cliente',
    'cliente@ecohome.com',
    '$2a$10$5tWY5xY5xY5xY5xY5xY5xO5xY5xY5xY5xY5xY5xY5xY5xY5xY5x',
    'client'
) ON CONFLICT (email) DO NOTHING;

-- Productos de ejemplo
INSERT INTO products (name, price, description, created_by) VALUES
('Vaso de Vidrio Reciclado 350ml', 12.99, 'Vaso ecológico hecho con vidrio 100% reciclado', 1),
('Plato Biodegradable 25cm', 8.50, 'Plato elaborado con materiales biodegradables', 1),
('Cubiertos de Bambú (Set de 4)', 15.75, 'Set de cubiertos ecológicos de bambú sostenible', 1),
('Botella Reutilizable 750ml', 22.00, 'Botella de acero inoxidable con diseño moderno', 1),
('Bolsa de Tela Orgánica', 6.99, 'Bolsa reutilizable de algodón orgánico', 1)
ON CONFLICT DO NOTHING;

-- Mensajes de ejemplo
INSERT INTO messages (user_id, username, content) VALUES
(1, 'admin', '¡Bienvenidos al chat de EcoHome Store!'),
(1, 'admin', 'Estamos aquí para ayudarte con tus pedidos')
ON CONFLICT DO NOTHING;