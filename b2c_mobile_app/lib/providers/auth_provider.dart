import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:b2c_mobile_app/models/user_model.dart';
import 'package:b2c_mobile_app/services/auth_service.dart';
import 'package:b2c_mobile_app/services/push_notification_service.dart';

class AuthProvider extends ChangeNotifier {
  final AuthService _authService = AuthService();
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  UserModel? _user;
  bool _isLoading = false;
  bool _isAuthenticated = false;
  String? _error;

  UserModel? get user => _user;
  bool get isLoading => _isLoading;
  bool get isAuthenticated => _isAuthenticated;
  String? get error => _error;

  /// Initializes auth state by checking for a stored token.
  /// If a valid token exists, restores the user session via getProfile.
  Future<void> init() async {
    try {
      _isLoading = true;
      notifyListeners();

      final token = await _storage.read(key: 'access_token');
      if (token != null && token.isNotEmpty) {
        await getProfile();
        _isAuthenticated = _user != null;
        if (_isAuthenticated) {
          PushNotificationService.instance.init().catchError((_) {});
        }
      } else {
        _isAuthenticated = false;
      }
    } catch (e) {
      _isAuthenticated = false;
      _user = null;
      debugPrint('AuthProvider.init error: $e');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Logs in the user with email and password.
  /// Stores access_token and refresh_token in secure storage.
  Future<void> login(String email, String password) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _authService.login(email, password);
      final data = response.data['data'] ?? response.data;

      await _storage.write(
        key: 'access_token',
        value: data['accessToken'] as String,
      );
      await _storage.write(
        key: 'refresh_token',
        value: data['refreshToken'] as String,
      );

      if (data['user'] != null) {
        _user = UserModel.fromJson(data['user'] as Map<String, dynamic>);
      } else {
        await getProfile();
      }

      _isAuthenticated = true;
      PushNotificationService.instance.init().catchError((_) {});
    } catch (e) {
      _error = _extractErrorMessage(e);
      _isAuthenticated = false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Registers a new user account.
  /// Stores tokens if returned in the response.
  Future<void> register(Map<String, dynamic> data) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _authService.register(data);
      final responseData = response.data['data'] ?? response.data;

      if (responseData['accessToken'] != null) {
        await _storage.write(
          key: 'access_token',
          value: responseData['accessToken'] as String,
        );
        await _storage.write(
          key: 'refresh_token',
          value: responseData['refreshToken'] as String,
        );

        if (responseData['user'] != null) {
          _user = UserModel.fromJson(
            responseData['user'] as Map<String, dynamic>,
          );
        } else {
          await getProfile();
        }

        _isAuthenticated = true;
        PushNotificationService.instance.init().catchError((_) {});
      }
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Performs social login (e.g., Google, Apple, Facebook).
  /// Stores tokens from the response.
  Future<void> socialLogin(String provider, String token) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _authService.socialLogin(provider, token);
      final data = response.data['data'] ?? response.data;

      await _storage.write(
        key: 'access_token',
        value: data['accessToken'] as String,
      );
      await _storage.write(
        key: 'refresh_token',
        value: data['refreshToken'] as String,
      );

      if (data['user'] != null) {
        _user = UserModel.fromJson(data['user'] as Map<String, dynamic>);
      } else {
        await getProfile();
      }

      _isAuthenticated = true;
      PushNotificationService.instance.init().catchError((_) {});
    } catch (e) {
      _error = _extractErrorMessage(e);
      _isAuthenticated = false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Sends an OTP code to the specified phone number.
  Future<void> sendOtp(String phone) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _authService.sendOtp(phone);
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Verifies the OTP code for the given phone number.
  /// If the response contains tokens, stores them and sets authenticated state.
  Future<void> verifyOtp(String phone, String otp) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _authService.verifyOtp(phone, otp);
      final data = response.data['data'] ?? response.data;

      if (data['accessToken'] != null) {
        await _storage.write(
          key: 'access_token',
          value: data['accessToken'] as String,
        );
        await _storage.write(
          key: 'refresh_token',
          value: data['refreshToken'] as String,
        );

        if (data['user'] != null) {
          _user = UserModel.fromJson(data['user'] as Map<String, dynamic>);
        } else {
          await getProfile();
        }

        _isAuthenticated = true;
        PushNotificationService.instance.init().catchError((_) {});
      }
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Sends a forgot-password request for the given email.
  Future<void> forgotPassword(String email) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _authService.forgotPassword(email);
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Resets the user's password using the provided token.
  Future<void> resetPassword(String token, String password) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _authService.resetPassword(token, password);
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Logs out the current user.
  /// Clears tokens from secure storage and resets all auth state.
  Future<void> logout() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await PushNotificationService.instance.clearToken();
      await _authService.logout();
    } catch (e) {
      debugPrint('AuthProvider.logout error: $e');
    } finally {
      await _storage.delete(key: 'access_token');
      await _storage.delete(key: 'refresh_token');
      _user = null;
      _isAuthenticated = false;
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetches the current user's profile and updates state.
  Future<void> getProfile() async {
    try {
      _error = null;

      final response = await _authService.getProfile();
      final data = response.data['data'] ?? response.data;

      _user = UserModel.fromJson(data as Map<String, dynamic>);
    } catch (e) {
      _error = _extractErrorMessage(e);
      _user = null;
    }
    notifyListeners();
  }

  /// Clears any currently stored error message.
  void clearError() {
    _error = null;
    notifyListeners();
  }

  /// Extracts a human-readable error message from an exception.
  String _extractErrorMessage(dynamic e) {
    try {
      final dynamic dioError = e;
      if (dioError.response?.data != null) {
        final data = dioError.response!.data;
        if (data is Map<String, dynamic>) {
          // Check top-level message
          if (data['message'] is String) return data['message'] as String;
          // Check nested error.message
          final error = data['error'];
          if (error is Map<String, dynamic> && error['message'] is String) {
            return error['message'] as String;
          }
          return e.toString();
        }
      }
      if (dioError.message != null) {
        return dioError.message as String;
      }
    } catch (_) {
      // Fall through to default
    }
    return e.toString();
  }
}
