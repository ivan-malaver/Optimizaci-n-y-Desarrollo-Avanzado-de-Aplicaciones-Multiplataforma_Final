import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../hooks/useSocket.js';

const Chat = () => {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  // Manejar mensajes recibidos
  const handleMessageReceived = (data, type) => {
    if (type === 'history') {
      setMessages(data);
    } else if (type === 'new') {
      setMessages(prev => [...prev, data]);
    }
  };

  const { isConnected, sendMessage } = useSocket(token, handleMessageReceived);

  // Scroll automático al último mensaje
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const success = sendMessage(inputText.trim());
    if (success) {
      setInputText('');
      setError(null);
    } else {
      setError('No se pudo enviar el mensaje');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h3>💬 Chat en Tiempo Real</h3>
        <span className={`chat-status ${isConnected ? 'online' : 'offline'}`}>
          {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
        </span>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-chat">
            <p>No hay mensajes aún. ¡Sé el primero en enviar uno!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-item ${msg.user_id === user?.id ? 'own' : 'other'}`}
            >
              <div className="message-header">
                <strong>{msg.username}</strong>
                <span className="message-time">{formatTime(msg.created_at)}</span>
              </div>
              <div className="message-content">{msg.content}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && <div className="chat-error">{error}</div>}

      <form className="chat-input-form" onSubmit={handleSend}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Escribe un mensaje..."
          disabled={!isConnected}
        />
        <button type="submit" disabled={!isConnected || !inputText.trim()}>
          Enviar
        </button>
      </form>
    </div>
  );
};

export default Chat;