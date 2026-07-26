import React, { useState, useEffect } from 'react';
import ProductCard from '../common/ProductCard.jsx';
import ProductForm from './ProductForm.jsx';
import { productAPI, userAPI } from '../../api/endpoints.js';
import { useAuth } from '../../context/AuthContext.jsx';

const ProductList = () => {
  const { user, updateUser } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productAPI.getAll();
      setProducts(response.data);
    } catch (err) {
      setError('Error al cargar los productos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await userAPI.getStats();
      if (user) {
        const updatedUser = { ...user, productCount: response.data.productCount };
        updateUser(updatedUser);
      }
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
    }
  };

  useEffect(() => {
    loadProducts();
    loadStats();
  }, []);

  const handleCreate = async (productData) => {
    try {
      const response = await productAPI.create(productData);
      setProducts([response.data.product, ...products]);
      setShowForm(false);
      await loadStats(); // Actualizar contador
    } catch (err) {
      setError('Error al crear el producto');
      console.error(err);
    }
  };

  const handleUpdate = async (id, productData) => {
    try {
      const response = await productAPI.update(id, productData);
      setProducts(products.map(p => 
        p.id === id ? response.data.product : p
      ));
      setEditingProduct(null);
      setShowForm(false);
    } catch (err) {
      setError('Error al actualizar el producto');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
      await productAPI.delete(id);
      setProducts(products.filter(p => p.id !== id));
      await loadStats(); // Actualizar contador
    } catch (err) {
      setError('Error al eliminar el producto');
      console.error(err);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  if (loading) {
    return <div className="loading">Cargando productos...</div>;
  }

  return (
    <div className="product-list-container">
      <div className="product-list-header">
        <h2>📦 Catálogo de Productos</h2>
        <button className="create-btn" onClick={() => setShowForm(true)}>
          + Agregar Producto
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <ProductForm
          product={editingProduct}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          onCancel={handleCancel}
        />
      )}

      <div className="product-grid">
        {products.length === 0 ? (
          <div className="empty-message">
            <p>No hay productos disponibles.</p>
            <p>¡Sé el primero en agregar uno!</p>
          </div>
        ) : (
          products.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isOwner={product.created_by === user?.id || user?.role === 'admin'}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default ProductList;