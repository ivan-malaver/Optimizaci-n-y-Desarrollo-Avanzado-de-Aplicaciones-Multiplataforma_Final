import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/message.dart';
import '../models/user.dart';
import '../providers/auth_provider.dart';
import '../services/socket_service.dart';

class ChatScreen extends StatefulWidget {
  const ChatScreen({super.key});

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final SocketService _socketService = SocketService.instance;
  final List<Message> _messages = [];
  final TextEditingController _textController = TextEditingController();
  
  bool _isConnected = false;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _setupSocketCallbacks();
    _socketService.connect();
  }

  @override
  void dispose() {
    _textController.dispose();
    _socketService.dispose();
    super.dispose();
  }

  void _setupSocketCallbacks() {
    _socketService.onHistoryReceived = (history) {
      setState(() {
        _messages.clear();
        _messages.addAll(history);
      });
    };

    _socketService.onNewMessage = (message) {
      setState(() {
        _messages.add(message);
      });
    };

    _socketService.onError = (error) {
      setState(() {
        _errorMessage = error;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('❌ $error'),
          backgroundColor: Colors.red,
        ),
      );
    };

    _socketService.onConnectionChange = (connected) {
      setState(() {
        _isConnected = connected;
        if (connected) {
          _errorMessage = null;
        }
      });
    };
  }

  void _sendMessage() {
    final content = _textController.text.trim();
    if (content.isEmpty) return;

    final success = _socketService.sendMessage(content);
    if (success) {
      _textController.clear();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('❌ No se pudo enviar el mensaje'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  String _formatTime(DateTime date) {
    return '${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    return Scaffold(
      appBar: AppBar(
        title: const Text('💬 Chat en Tiempo Real'),
        backgroundColor: Colors.green.shade700,
        foregroundColor: Colors.white,
        actions: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            margin: const EdgeInsets.only(right: 12),
            decoration: BoxDecoration(
              color: _isConnected ? Colors.green.shade300 : Colors.red.shade300,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              _isConnected ? '🟢 Conectado' : '🔴 Desconectado',
              style: const TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.w600,
                fontSize: 12,
              ),
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          // Área de mensajes
          Expanded(
            child: _buildMessagesList(),
          ),
          
          // Mensaje de error
          if (_errorMessage != null)
            Container(
              padding: const EdgeInsets.all(8),
              color: Colors.red.shade50,
              child: Row(
                children: [
                  const Icon(Icons.error_outline, color: Colors.red),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      _errorMessage!,
                      style: const TextStyle(color: Colors.red),
                    ),
                  ),
                ],
              ),
            ),
          
          // Input de mensaje
          _buildInputBar(),
        ],
      ),
    );
  }

  Widget _buildMessagesList() {
    if (_messages.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.chat_bubble_outline, size: 64, color: Colors.grey.shade400),
            const SizedBox(height: 16),
            Text(
              'No hay mensajes aún',
              style: TextStyle(color: Colors.grey.shade600),
            ),
            const SizedBox(height: 8),
            Text(
              '¡Sé el primero en enviar un mensaje!',
              style: TextStyle(
                color: Colors.grey.shade400,
                fontSize: 12,
              ),
            ),
          ],
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _messages.length,
      itemBuilder: (context, index) {
        final message = _messages[index];
        final isOwn = message.userId == Provider.of<AuthProvider>(context).user?.id;

        return _buildMessageBubble(message, isOwn);
      },
    );
  }

  Widget _buildMessageBubble(Message message, bool isOwn) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        mainAxisAlignment: isOwn ? MainAxisAlignment.end : MainAxisAlignment.start,
        children: [
          Flexible(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
              decoration: BoxDecoration(
                color: isOwn ? Colors.green.shade600 : Colors.grey.shade200,
                borderRadius: BorderRadius.only(
                  topLeft: const Radius.circular(12),
                  topRight: const Radius.circular(12),
                  bottomLeft: isOwn ? const Radius.circular(12) : const Radius.circular(4),
                  bottomRight: isOwn ? const Radius.circular(4) : const Radius.circular(12),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: isOwn ? MainAxisAlignment.end : MainAxisAlignment.start,
                    children: [
                      Text(
                        message.username,
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          color: isOwn ? Colors.white : Colors.green.shade800,
                          fontSize: 12,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        _formatTime(message.createdAt),
                        style: TextStyle(
                          fontSize: 10,
                          color: isOwn ? Colors.white70 : Colors.grey.shade600,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    message.content,
                    style: TextStyle(
                      color: isOwn ? Colors.white : Colors.black87,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInputBar() {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.grey.shade300,
            offset: const Offset(0, -2),
            blurRadius: 4,
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _textController,
              decoration: InputDecoration(
                hintText: _isConnected ? 'Escribe un mensaje...' : 'Conectando...',
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(24),
                ),
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                filled: true,
                fillColor: Colors.grey.shade50,
              ),
              onSubmitted: (_) => _sendMessage(),
              enabled: _isConnected,
            ),
          ),
          const SizedBox(width: 8),
          CircleAvatar(
            backgroundColor: _isConnected && _textController.text.isNotEmpty
                ? Colors.green.shade700
                : Colors.grey.shade400,
            child: IconButton(
              icon: const Icon(Icons.send, color: Colors.white, size: 20),
              onPressed: (_isConnected && _textController.text.isNotEmpty)
                  ? _sendMessage
                  : null,
            ),
          ),
        ],
      ),
    );
  }
}