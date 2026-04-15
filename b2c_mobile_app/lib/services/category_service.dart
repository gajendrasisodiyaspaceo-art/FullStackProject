import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class CategoryService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> getCategories() async {
    return await _dio.get(ApiConfig.categories);
  }

  Future<Response> getCategoryBySlug(String slug) async {
    return await _dio.get(ApiConfig.categoryBySlug(slug));
  }

  Future<Response> getCategoryProducts(
    String id, {
    int page = 1,
    int limit = 10,
  }) async {
    return await _dio.get(
      ApiConfig.categoryProducts(id),
      queryParameters: {
        'page': page,
        'limit': limit,
      },
    );
  }
}
