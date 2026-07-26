// Controlador para los endpoints de productos
import Product from '../models/Product.js';
import User from '../models/User.js';

export const productController = {
    // Obtener todos los productos
    async getAll(req, res) {
        try {
            const products = await Product.getAll();
            res.json(products);
        } catch (error) {
            console.error('Error al obtener productos:', error);
            res.status(500).json({ 
                error: 'Error al obtener los productos' 
            });
        }
    },

    // Obtener un producto por ID
    async getById(req, res) {
        try {
            const { id } = req.params;
            const product = await Product.getById(id);
            
            if (!product) {
                return res.status(404).json({ 
                    error: 'Producto no encontrado' 
                });
            }
            
            res.json(product);
        } catch (error) {
            console.error('Error al obtener producto:', error);
            res.status(500).json({ 
                error: 'Error al obtener el producto' 
            });
        }
    },

    // Crear un nuevo producto
    async create(req, res) {
        try {
            const { name, price, description } = req.body;
            const userId = req.user.id;

            // Validaciones
            if (!name || !name.trim()) {
                return res.status(400).json({ 
                    error: 'El nombre del producto es obligatorio' 
                });
            }

            if (!price || isNaN(price) || parseFloat(price) <= 0) {
                return res.status(400).json({ 
                    error: 'El precio debe ser un número mayor a 0' 
                });
            }

            // Crear el producto
            const newProduct = await Product.create({
                name: name.trim(),
                price: parseFloat(price),
                description: description?.trim() || null,
                created_by: userId
            });

            // Obtener estadísticas actualizadas
            const stats = await User.getStats(userId);

            res.status(201).json({
                message: 'Producto creado exitosamente',
                product: newProduct,
                stats: {
                    productCount: stats?.product_count || 0
                }
            });

        } catch (error) {
            console.error('Error al crear producto:', error);
            res.status(500).json({ 
                error: 'Error al crear el producto' 
            });
        }
    },

    // Actualizar un producto
    async update(req, res) {
        try {
            const { id } = req.params;
            const { name, price, description } = req.body;
            const userId = req.user.id;

            // Verificar que el producto existe
            const existingProduct = await Product.getById(id);
            if (!existingProduct) {
                return res.status(404).json({ 
                    error: 'Producto no encontrado' 
                });
            }

            // Verificar que el usuario es el creador o es admin
            if (existingProduct.created_by !== userId && req.user.role !== 'admin') {
                return res.status(403).json({ 
                    error: 'No tienes permiso para editar este producto' 
                });
            }

            // Validaciones
            if (name && !name.trim()) {
                return res.status(400).json({ 
                    error: 'El nombre del producto es obligatorio' 
                });
            }

            if (price !== undefined && (isNaN(price) || parseFloat(price) <= 0)) {
                return res.status(400).json({ 
                    error: 'El precio debe ser un número mayor a 0' 
                });
            }

            // Actualizar el producto
            const updatedProduct = await Product.update(id, {
                name: name?.trim() || existingProduct.name,
                price: price !== undefined ? parseFloat(price) : existingProduct.price,
                description: description?.trim() || existingProduct.description
            });

            res.json({
                message: 'Producto actualizado exitosamente',
                product: updatedProduct
            });

        } catch (error) {
            console.error('Error al actualizar producto:', error);
            res.status(500).json({ 
                error: 'Error al actualizar el producto' 
            });
        }
    },

    // Eliminar un producto
    async delete(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            // Verificar que el producto existe
            const existingProduct = await Product.getById(id);
            if (!existingProduct) {
                return res.status(404).json({ 
                    error: 'Producto no encontrado' 
                });
            }

            // Verificar que el usuario es el creador o es admin
            if (existingProduct.created_by !== userId && req.user.role !== 'admin') {
                return res.status(403).json({ 
                    error: 'No tienes permiso para eliminar este producto' 
                });
            }

            // Eliminar el producto
            await Product.delete(id);

            res.json({
                message: 'Producto eliminado exitosamente'
            });

        } catch (error) {
            console.error('Error al eliminar producto:', error);
            res.status(500).json({ 
                error: 'Error al eliminar el producto' 
            });
        }
    }
};

export default productController;