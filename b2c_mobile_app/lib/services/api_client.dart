import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:b2c_mobile_app/config/api_config.dart';

class ApiClient {
  static ApiClient? _instance;
  late final Dio _dio;
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  ApiClient._internal() {
    _dio = Dio(
      BaseOptions(
        baseUrl: ApiConfig.baseUrl,
        connectTimeout: const Duration(seconds: 30),
        receiveTimeout: const Duration(seconds: 30),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
      ),
    );

    _dio.interceptors.add(_authInterceptor());
    _dio.interceptors.add(_tokenRefreshInterceptor());
    _dio.interceptors.add(_errorInterceptor());
  }

  static ApiClient get instance {
    _instance ??= ApiClient._internal();
    return _instance!;
  }

  Dio get dio => _dio;

  // --- Auth Interceptor ---
  InterceptorsWrapper _authInterceptor() {
    return InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: 'access_token');
        if (token != null && token.isNotEmpty) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
    );
  }

  // --- Token Refresh Interceptor ---
  InterceptorsWrapper _tokenRefreshInterceptor() {
    return InterceptorsWrapper(
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          try {
            final refreshToken = await _storage.read(key: 'refresh_token');
            if (refreshToken == null || refreshToken.isEmpty) {
              await clearTokens();
              return handler.next(error);
            }

            // Use a fresh Dio instance to avoid interceptor loops
            final refreshDio = Dio(
              BaseOptions(
                baseUrl: ApiConfig.baseUrl,
                connectTimeout: const Duration(seconds: 30),
                receiveTimeout: const Duration(seconds: 30),
                headers: {
                  'Content-Type': 'application/json',
                  'Accept': 'application/json',
                  'ngrok-skip-browser-warning': 'true',
                },
              ),
            );

            final response = await refreshDio.post(
              ApiConfig.refreshToken,
              data: {'refreshToken': refreshToken},
            );

            final refreshData = response.data['data'] ?? response.data;
            final newAccessToken = refreshData['accessToken'] as String?;
            final newRefreshToken = refreshData['refreshToken'] as String?;

            if (newAccessToken != null) {
              await _storage.write(key: 'access_token', value: newAccessToken);
            }
            if (newRefreshToken != null) {
              await _storage.write(
                key: 'refresh_token',
                value: newRefreshToken,
              );
            }

            // Retry the original request with the new token
            final opts = error.requestOptions;
            opts.headers['Authorization'] = 'Bearer $newAccessToken';

            final retryResponse = await _dio.fetch(opts);
            return handler.resolve(retryResponse);
          } catch (_) {
            await clearTokens();
            return handler.next(error);
          }
        }
        handler.next(error);
      },
    );
  }

  // --- Error Interceptor ---
  InterceptorsWrapper _errorInterceptor() {
    return InterceptorsWrapper(
      onError: (error, handler) {
        String message;

        switch (error.type) {
          case DioExceptionType.connectionTimeout:
            message = 'Connection timed out. Please check your internet connection.';
            break;
          case DioExceptionType.sendTimeout:
            message = 'Request timed out while sending data. Please try again.';
            break;
          case DioExceptionType.receiveTimeout:
            message = 'Server took too long to respond. Please try again.';
            break;
          case DioExceptionType.connectionError:
            message = 'Unable to connect to the server. Please check your internet connection.';
            break;
          case DioExceptionType.cancel:
            message = 'Request was cancelled.';
            break;
          case DioExceptionType.badResponse:
            message = _extractServerMessage(error.response) ??
                _mapStatusCodeToMessage(error.response?.statusCode);
            break;
          case DioExceptionType.badCertificate:
            message = 'Security certificate error. Please try again later.';
            break;
          case DioExceptionType.unknown:
            message = 'An unexpected error occurred. Please try again.';
            break;
        }

        error = error.copyWith(message: message);
        handler.next(error);
      },
    );
  }

  /// Extracts error message from server response body, if available.
  String? _extractServerMessage(Response? response) {
    try {
      final data = response?.data;
      if (data is Map<String, dynamic>) {
        // Check top-level message
        if (data['message'] is String) return data['message'] as String;
        // Check nested error.message (backend format: { error: { message: "..." } })
        final error = data['error'];
        if (error is Map<String, dynamic> && error['message'] is String) {
          return error['message'] as String;
        }
      }
    } catch (_) {
      // Fall through
    }
    return null;
  }

  String _mapStatusCodeToMessage(int? statusCode) {
    switch (statusCode) {
      case 400:
        return 'Bad request. Please check your input.';
      case 401:
        return 'Session expired. Please log in again.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'The requested resource was not found.';
      case 409:
        return 'A conflict occurred. Please try again.';
      case 422:
        return 'Invalid data provided. Please check your input.';
      case 429:
        return 'Too many requests. Please wait and try again.';
      case 500:
        return 'Server error. Please try again later.';
      case 502:
        return 'Server is temporarily unavailable. Please try again later.';
      case 503:
        return 'Service unavailable. Please try again later.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }

  // --- Public Methods ---

  Future<void> setToken(String token) async {
    await _storage.write(key: 'access_token', value: token);
  }

  Future<void> clearTokens() async {
    await _storage.delete(key: 'access_token');
    await _storage.delete(key: 'refresh_token');
  }
}
