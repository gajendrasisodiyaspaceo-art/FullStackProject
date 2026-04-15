import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class UserService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> updateProfile(Map<String, dynamic> data) async {
    return await _dio.put(
      ApiConfig.updateProfile,
      data: data,
    );
  }

  Future<Response> changePassword(
    String currentPassword,
    String newPassword,
  ) async {
    return await _dio.put(
      ApiConfig.changePassword,
      data: {
        'currentPassword': currentPassword,
        'newPassword': newPassword,
      },
    );
  }

  Future<Response> setDefaultAddress(String id) async {
    return await _dio.put(ApiConfig.addressSetDefault(id));
  }

  Future<Response> getAddresses() async {
    return await _dio.get(ApiConfig.addresses);
  }

  Future<Response> addAddress(Map<String, dynamic> data) async {
    return await _dio.post(
      ApiConfig.addresses,
      data: data,
    );
  }

  Future<Response> updateAddress(
    String id,
    Map<String, dynamic> data,
  ) async {
    return await _dio.put(
      ApiConfig.addressDetail(id),
      data: data,
    );
  }

  Future<Response> deleteAddress(String id) async {
    return await _dio.delete(ApiConfig.addressDetail(id));
  }
}
