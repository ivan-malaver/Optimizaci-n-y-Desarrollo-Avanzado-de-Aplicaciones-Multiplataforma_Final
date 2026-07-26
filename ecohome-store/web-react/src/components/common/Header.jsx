import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { userAPI } from '../../api/endpoints.js';

const Header = ({ onLogout }) => {
  const { user, token } = useAuth();
  const [productCount, setProductCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      loadStats();
    }
  }, [user, token]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getStats();
      setProductCount(response.data.productCount || 0);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  // Función para actualizar el contador desde el componente padre
  const updateCount = (newCount) => {
    setProductCount(newCount);
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1>🌿 EcoHome Store</h1>
      </div>
      <div className="header-center">
        <span className="user-badge">
          👤 {user?.username || 'Usuario'}
          {!loading && (
            <span className="product-count"> ({productCount})</span>
          )}
        </span>
      </div>
      <div className="header-right">
        <button className="logout-btn" onClick={onLogout}>
          Cerrar Sesión
        </button>
      </div>
    </header>
  );
};

export default Header;