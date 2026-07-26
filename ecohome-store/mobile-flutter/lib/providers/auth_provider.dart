import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';

import '../models/user.dart';
import '../services/api_service.dart';

class AuthProvider extends ChangeNotifier {
  User? _user;
  String? _token;
  bool _isLoading = true;

  User? get user => _user;
  String? get token => _token;
  bool get isAuthenticated => _user != null && _token != null;
  bool get isLoading => _isLoading;

  AuthProvider() {
    _loadSession();
  }

  Future<void> _loadSession() async {
    _isLoading = true;
    notifyListeners();

    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString('token');
      final userJson = prefs.getString('user');

      if (token != null && userJson != null) {
        _token = token;
        _user = User.fromJson(jsonDecode(userJson));
      }
    } catch (e) {
      print('Error al cargar sesión: $e');
    }

    _isLoading = false;
    notifyListeners();
  }

  Future<bool> login(String email, String password) async {
    final result = await ApiService().login(email, password);
    
    if (result['success']) {
      _token = result['token'];
      _user = result['user'];
      notifyListeners();
      return true;
    }
    
    return false;
  }

  Future<bool> signup({
    required String username,
    required String email,
    required String password,
    String role = 'client',
  }) async {
    final result = await ApiService().signup(
      username: username,
      email: email,
      password: password,
      role: role,
    );
    
    if (result['success']) {
      _token = result['token'];
      _user = result['user'];
      notifyListeners();
      return true;
    }
    
    return false;
  }

  Future<void> logout() async {
    await ApiService.logout();
    _token = null;
    _user = null;
    notifyListeners();
  }

  void updateUser(User user) {
    _user = user;
    notifyListeners();
  }

  void updateProductCount(int count) {
    if (_user != null) {
      _user = _user!.copyWith(productCount: count);
      notifyListeners();
    }
  }
}