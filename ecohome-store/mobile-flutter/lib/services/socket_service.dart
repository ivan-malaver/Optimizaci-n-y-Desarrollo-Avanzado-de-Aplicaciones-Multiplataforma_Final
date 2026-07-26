import 'package:socket_io_client/socket_io_client.dart' as IO;
import 'package:shared_preferences/shared_preferences.dart';

import '../models/message.dart';
import '../utils/constants.dart';

class SocketService {
  static SocketService? _instance;
  late IO.Socket _socket;
  bool _isConnected = false;
  
  // Callbacks
  Function(List<Message>)? onHistoryReceived;
  Function(Message)? onNewMessage;
  Function(String)? onError;
  Function(bool)? onConnectionChange;

  SocketService._internal();

  static SocketService get instance {
    _instance ??= SocketService._internal();
    return _instance!;
  }

  bool get isConnected => _isConnected;

  void connect() async {
    if (_isConnected) return;

    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token') ?? '';
    
    if (token.isEmpty) {
      _onError('No hay token de autenticación');
      return;
    }

    _socket = IO.io(
      Constants.socketUrl,
      IO.OptionBuilder()
          .setTransports(['websocket'])
          .setAuth({'token': token})
          .setExtraHeaders({
            'Content-Type': 'application/json',
          })
          .build(),
    );

    _socket.onConnect((_) {
      _isConnected = true;
      print('✅ Conectado al servidor de chat');
      _onConnectionChange(true);
    });

    _socket.onDisconnect((_) {
      _isConnected = false;
      print('❌ Desconectado del servidor de chat');
      _onConnectionChange(false);
    });

    _socket.on('connect_error', (data) {
      print('❌ Error de conexión: $data');
      _onError('Error de autenticación');
    });

    _socket.on('chat-history', (data) {
      final List<Message> history = (data as List)
          .map((msg) => Message.fromJson(msg))
          .toList();
      _onHistoryReceived(history);
    });

    _socket.on('new-message', (data) {
      final message = Message.fromJson(data);
      _onNewMessage(message);
    });

    _socket.on('error', (data) {
      _onError(data['message'] ?? 'Error en el servidor');
    });
  }

  void disconnect() {
    if (_socket != null && _isConnected) {
      _socket.disconnect();
      _isConnected = false;
    }
  }

  bool sendMessage(String content) {
    if (!_isConnected) {
      _onError('No hay conexión con el servidor');
      return false;
    }

    _socket.emit('new-message', {'content': content});
    return true;
  }

  // =============================================
  // CALLBACKS INTERNOS
  // =============================================

  void _onHistoryReceived(List<Message> messages) {
    if (onHistoryReceived != null) {
      onHistoryReceived!(messages);
    }
  }

  void _onNewMessage(Message message) {
    if (onNewMessage != null) {
      onNewMessage!(message);
    }
  }

  void _onError(String error) {
    if (onError != null) {
      onError!(error);
    }
  }

  void _onConnectionChange(bool connected) {
    if (onConnectionChange != null) {
      onConnectionChange!(connected);
    }
  }

  void dispose() {
    disconnect();
    _instance = null;
  }
}