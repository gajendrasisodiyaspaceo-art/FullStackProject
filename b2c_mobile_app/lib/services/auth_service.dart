import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class AuthService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> login(String email, String password) async {
    return await _dio.post(
      ApiConfig.login,
      data: {
        'email': email,
        'password': password,
      },
    );
  }

  Future<Response> register(Map<String, dynamic> data) async {
    return await _dio.post(
      ApiConfig.register,
      data: data,
    );
  }

  Future<Response> socialLogin(String provider, String token) async {
    return await _dio.post(
      ApiConfig.socialLogin,
      data: {
        'provider': provider,
        'token': token,
      },
    );
  }

  Future<Response> sendOtp(String phone, {String type = 'registration'}) async {
    return await _dio.post(
      ApiConfig.sendOtp,
      data: {
        'phone': phone,
        'type': type,
      },
    );
  }

  Future<Response> verifyOtp(String phone, String otp) async {
    return await _dio.post(
      ApiConfig.verifyOtp,
      data: {
        'phone': phone,
        'otp': otp,
      },
    );
  }

  Future<Response> forgotPassword(String email) async {
    return await _dio.post(
      ApiConfig.forgotPassword,
      data: {
        'email': email,
      },
    );
  }

  Future<Response> resetPassword(String token, String password) async {
    return await _dio.post(
      ApiConfig.resetPassword,
      data: {
        'token': token,
        'password': password,
      },
    );
  }

  Future<Response> refreshToken(String refreshToken) async {
    return await _dio.post(
      ApiConfig.refreshToken,
      data: {
        'refreshToken': refreshToken,
      },
    );
  }

  Future<Response> getProfile() async {
    return await _dio.get(ApiConfig.profile);
  }

  Future<Response> logout() async {
    return await _dio.post(ApiConfig.logout);
  }
}
