import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

export const useSocket = (token, onMessageReceived) => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000', {
      auth: { token },
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Conectado al servidor de chat');
      setIsConnected(true);
      setError(null);
    });

    socket.on('disconnect', () => {
      console.log('❌ Desconectado del servidor de chat');
      setIsConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.error('Error de conexión:', err.message);
      setError('Error de autenticación. Por favor, inicia sesión nuevamente.');
      setIsConnected(false);
    });

    socket.on('chat-history', (messages) => {
      console.log(`📜 Historial recibido: ${messages.length} mensajes`);
      if (onMessageReceived) {
        onMessageReceived(messages, 'history');
      }
    });

    socket.on('new-message', (message) => {
      console.log(`💬 Nuevo mensaje de: ${message.username}`);
      if (onMessageReceived) {
        onMessageReceived(message, 'new');
      }
    });

    socket.on('error', (data) => {
      console.error('Error del servidor:', data);
      setError(data.message || 'Error en el servidor');
    });

    return () => {
      console.log('🧹 Limpiando conexión Socket');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const sendMessage = (content) => {
    if (!socketRef.current || !isConnected) {
      setError('No hay conexión con el servidor');
      return false;
    }

    socketRef.current.emit('new-message', { content });
    return true;
  };

  return {
    isConnected,
    error,
    sendMessage,
    socket: socketRef.current,
  };
};

export default useSocket;