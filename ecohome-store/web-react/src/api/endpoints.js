import api from './axiosConfig.js';

// =============================================
// ENDPOINTS DE AUTENTICACIÓN
// =============================================

export const authAPI = {
  // Registro de usuario
  signup: (userData) => api.post('/auth/signup', userData),
  
  // Inicio de sesión
  login: (credentials) => api.post('/auth/login', credentials),
};

// =============================================
// ENDPOINTS DE PRODUCTOS
// =============================================

export const productAPI = {
  // Obtener todos los productos
  getAll: () => api.get('/products'),
  
  // Obtener un producto por ID
  getById: (id) => api.get(`/products/${id}`),
  
  // Crear un nuevo producto
  create: (productData) => api.post('/products', productData),
  
  // Actualizar un producto
  update: (id, productData) => api.put(`/products/${id}`, productData),
  
  // Eliminar un producto
  delete: (id) => api.delete(`/products/${id}`),
};

// =============================================
// ENDPOINTS DE USUARIOS
// =============================================

export const userAPI = {
  // Obtener estadísticas del usuario autenticado
  getStats: () => api.get('/users/me/stats'),
  
  // Obtener perfil del usuario autenticado
  getProfile: () => api.get('/users/me/profile'),
};