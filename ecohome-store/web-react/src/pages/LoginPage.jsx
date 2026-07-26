import React from 'react';
import Login from '../components/auth/Login.jsx';

const LoginPage = ({ onLoginSuccess }) => {
  return (
    <div className="login-page">
      <Login onLoginSuccess={onLoginSuccess} />
    </div>
  );
};

export default LoginPage;