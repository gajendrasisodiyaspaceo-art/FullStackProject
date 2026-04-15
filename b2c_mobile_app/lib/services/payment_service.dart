import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class PaymentService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> createPayment(Map<String, dynamic> data) async {
    return await _dio.post(
      ApiConfig.createPayment,
      data: data,
    );
  }

  Future<Response> verifyPayment(Map<String, dynamic> data) async {
    return await _dio.post(
      ApiConfig.verifyPayment,
      data: data,
    );
  }
}
