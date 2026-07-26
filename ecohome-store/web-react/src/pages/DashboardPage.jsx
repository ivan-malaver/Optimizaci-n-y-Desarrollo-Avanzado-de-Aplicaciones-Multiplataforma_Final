import React from 'react';
import Header from '../components/common/Header.jsx';
import ProductList from '../components/products/ProductList.jsx';
import Chat from '../components/chat/Chat.jsx';

const DashboardPage = ({ onLogout }) => {
  return (
    <div className="dashboard-page">
      <Header onLogout={onLogout} />
      
      <div className="dashboard-content">
        <div className="products-section">
          <ProductList />
        </div>
        
        <div className="chat-section">
          <Chat />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;