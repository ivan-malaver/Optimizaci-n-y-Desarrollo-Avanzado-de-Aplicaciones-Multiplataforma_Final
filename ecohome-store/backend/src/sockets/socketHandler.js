// Manejador de eventos de Socket.IO
import Message from '../models/Message.js';
import { getIO } from '../config/socket.js';

export const configureSocket = (io) => {
    io.on('connection', async (socket) => {
        const user = socket.user;
        console.log(`✅ Usuario conectado: ${user.username} (${user.id}) - Socket: ${socket.id}`);

        try {
            // Enviar los últimos 10 mensajes al cliente que se acaba de conectar
            const messages = await Message.getLastMessages(10);
            socket.emit('chat-history', messages);
            console.log(`📜 Historial enviado a ${user.username}: ${messages.length} mensajes`);
        } catch (error) {
            console.error('Error al obtener historial:', error);
            socket.emit('error', { message: 'Error al cargar el historial' });
        }

        // Escuchar evento 'new-message'
        socket.on('new-message', async (data) => {
            try {
                // Validar que el mensaje no esté vacío
                if (!data.content || data.content.trim() === '') {
                    socket.emit('error', { message: 'El mensaje no puede estar vacío' });
                    return;
                }

                // Guardar el mensaje en la base de datos
                const savedMessage = await Message.save({
                    userId: user.id,
                    username: user.username,
                    content: data.content.trim()
                });

                console.log(`💬 Mensaje de ${user.username}: ${savedMessage.content}`);

                // Reenviar el mensaje a TODOS los clientes conectados (broadcast)
                io.emit('new-message', {
                    id: savedMessage.id,
                    user_id: savedMessage.user_id,
                    username: savedMessage.username,
                    content: savedMessage.content,
                    created_at: savedMessage.created_at
                });

            } catch (error) {
                console.error('Error al guardar mensaje:', error);
                socket.emit('error', { message: 'Error al enviar el mensaje' });
            }
        });

        // Evento de desconexión
        socket.on('disconnect', () => {
            console.log(`❌ Usuario desconectado: ${user.username} (${user.id}) - Socket: ${socket.id}`);
        });

        // Evento de error
        socket.on('error', (error) => {
            console.error(`Socket error para ${user.username}:`, error);
        });
    });
};

export default configureSocket;