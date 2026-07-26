import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../models/user.dart';
import '../models/product.dart';
import '../utils/constants.dart';

class ApiService {
  final String baseUrl = Constants.apiUrl;

  // =============================================
  // AUTENTICACIÓN
  // =============================================

  Future<Map<String, dynamic>> login(String email, String password) async {
    final url = Uri.parse('$baseUrl/auth/login');
    final response = await http.post(
      url,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'password': password,
      }),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      final token = data['token'];
      final user = User.fromJson(data['user']);
      
      // Guardar token y usuario
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', token);
      await prefs.setString('user', jsonEncode(user.toJson()));
      
      return {
        'success': true,
        'token': token,
        'user': user,
      };
    } else {
      final error = jsonDecode(response.body);
      return {
        'success': false,
        'error': error['error'] ?? 'Error al iniciar sesión',
      };
    }
  }

  Future<Map<String, dynamic>> signup({
    required String username,
    required String email,
    required String password,
    String role = 'client',
  }) async {
    final url = Uri.parse('$baseUrl/auth/signup');
    final response = await http.post(
      url,
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'username': username,
        'email': email,
        'password': password,
        'role': role,
      }),
    );

    if (response.statusCode == 201) {
      final data = jsonDecode(response.body);
      final token = data['token'];
      final user = User.fromJson(data['user']);
      
      // Guardar token y usuario
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', token);
      await prefs.setString('user', jsonEncode(user.toJson()));
      
      return {
        'success': true,
        'token': token,
        'user': user,
      };
    } else {
      final error = jsonDecode(response.body);
      return {
        'success': false,
        'error': error['error'] ?? 'Error al registrar usuario',
      };
    }
  }

  // =============================================
  // PRODUCTOS
  // =============================================

  Future<List<Product>> getProducts() async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl/products');
    
    final response = await http.get(
      url,
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = jsonDecode(response.body);
      return data.map((json) => Product.fromJson(json)).toList();
    } else {
      throw Exception('Error al cargar productos');
    }
  }

  Future<Map<String, dynamic>> createProduct({
    required String name,
    required double price,
    String? description,
  }) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl/products');
    
    final response = await http.post(
      url,
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
      body: jsonEncode({
        'name': name,
        'price': price,
        'description': description,
      }),
    );

    if (response.statusCode == 201) {
      final data = jsonDecode(response.body);
      return {
        'success': true,
        'product': Product.fromJson(data['product']),
        'stats': data['stats'],
      };
    } else {
      final error = jsonDecode(response.body);
      return {
        'success': false,
        'error': error['error'] ?? 'Error al crear producto',
      };
    }
  }

  Future<Map<String, dynamic>> updateProduct({
    required int id,
    required String name,
    required double price,
    String? description,
  }) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl/products/$id');
    
    final response = await http.put(
      url,
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
      body: jsonEncode({
        'name': name,
        'price': price,
        'description': description,
      }),
    );

    if (response.statusCode == 200) {
      final data = jsonDecode(response.body);
      return {
        'success': true,
        'product': Product.fromJson(data['product']),
      };
    } else {
      final error = jsonDecode(response.body);
      return {
        'success': false,
        'error': error['error'] ?? 'Error al actualizar producto',
      };
    }
  }

  Future<bool> deleteProduct(int id) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl/products/$id');
    
    final response = await http.delete(
      url,
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );

    return response.statusCode == 200;
  }

  // =============================================
  // ESTADÍSTICAS DE USUARIO
  // =============================================

  Future<Map<String, dynamic>> getUserStats() async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl/users/me/stats');
    
    final response = await http.get(
      url,
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );

    if (response.statusCode == 200) {
      return jsonDecode(response.body);
    } else {
      throw Exception('Error al obtener estadísticas');
    }
  }

  // =============================================
  // HELPERS
  // =============================================

  Future<String> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('token') ?? '';
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
    await prefs.remove('user');
  }

  static Future<User?> getCurrentUser() async {
    final prefs = await SharedPreferences.getInstance();
    final userJson = prefs.getString('user');
    if (userJson != null) {
      return User.fromJson(jsonDecode(userJson));
    }
    return null;
  }
}