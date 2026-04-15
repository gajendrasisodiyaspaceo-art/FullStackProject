import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class OrderService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> getOrders({
    int page = 1,
    int limit = 10,
  }) async {
    return await _dio.get(
      ApiConfig.orders,
      queryParameters: {
        'page': page,
        'limit': limit,
      },
    );
  }

  Future<Response> getOrderDetail(String id) async {
    return await _dio.get(ApiConfig.orderDetail(id));
  }

  Future<Response> createOrder(Map<String, dynamic> data) async {
    return await _dio.post(
      ApiConfig.orders,
      data: data,
    );
  }

  Future<Response> cancelOrder(String id, {String? reason}) async {
    final data = <String, dynamic>{};
    if (reason != null) data['reason'] = reason;

    return await _dio.put(
      ApiConfig.orderCancel(id),
      data: data,
    );
  }

  Future<Response> trackOrder(String id) async {
    return await _dio.get(ApiConfig.orderTrack(id));
  }
}
