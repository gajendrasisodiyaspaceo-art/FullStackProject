import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class ReturnService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> getReturns({
    int page = 1,
    int limit = 10,
    String? status,
  }) async {
    final params = <String, dynamic>{
      'page': page,
      'limit': limit,
    };
    if (status != null) params['status'] = status;

    return await _dio.get(
      '/returns',
      queryParameters: params,
    );
  }

  Future<Response> getReturnDetail(String returnNumber) async {
    return await _dio.get('/returns/$returnNumber');
  }

  Future<Response> createReturn(Map<String, dynamic> data) async {
    return await _dio.post(
      '/returns',
      data: data,
    );
  }
}
