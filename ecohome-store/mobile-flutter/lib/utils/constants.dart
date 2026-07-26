class Constants {
  // =============================================
  // CONFIGURACIÓN DE RED
  // =============================================
  // ⚠️ IMPORTANTE: Reemplaza con tu IP local
  // En desarrollo móvil, NO usar localhost
  // Obtén tu IP con: ipconfig (Windows) o ifconfig (Mac/Linux)
  // =============================================
  static const String baseUrl = 'http://192.168.1.100:3000';
  static const String socketUrl = 'http://192.168.1.100:3000';
  
  // =============================================
  // CLAVES DE ALMACENAMIENTO
  // =============================================
  static const String tokenKey = 'token';
  static const String userKey = 'user';
  
  // =============================================
  // CONFIGURACIÓN DEL CHAT
  // =============================================
  static const int chatHistoryLimit = 10;
}