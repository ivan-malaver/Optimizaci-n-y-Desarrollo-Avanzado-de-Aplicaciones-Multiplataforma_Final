import React from 'react';

const ProductCard = ({ product, onEdit, onDelete, isOwner }) => {
  return (
    <div className="product-card">
      <div className="product-header">
        <h3>{product.name}</h3>
        <span className="product-price">${product.price}</span>
      </div>
      {product.description && (
        <p className="product-description">{product.description}</p>
      )}
      <div className="product-footer">
        <span className="product-creator">
          👤 Creado por: {product.creator_username || 'Anónimo'}
        </span>
        <div className="product-actions">
          {isOwner && (
            <>
              <button 
                className="edit-btn" 
                onClick={() => onEdit(product)}
              >
                ✏️ Editar
              </button>
              <button 
                className="delete-btn" 
                onClick={() => onDelete(product.id)}
              >
                🗑️ Eliminar
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;