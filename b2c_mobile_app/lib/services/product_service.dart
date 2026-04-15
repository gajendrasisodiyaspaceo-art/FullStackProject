import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class ProductService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> getProducts({
    int page = 1,
    int limit = 10,
    String? category,
    String? sort,
    double? minPrice,
    double? maxPrice,
  }) async {
    final queryParams = <String, dynamic>{
      'page': page,
      'limit': limit,
    };

    if (category != null) queryParams['category'] = category;
    if (sort != null) queryParams['sort'] = sort;
    if (minPrice != null) queryParams['min_price'] = minPrice;
    if (maxPrice != null) queryParams['max_price'] = maxPrice;

    return await _dio.get(
      ApiConfig.products,
      queryParameters: queryParams,
    );
  }

  Future<Response> getProductDetail(String id) async {
    return await _dio.get(ApiConfig.productDetail(id));
  }

  Future<Response> getFeaturedProducts() async {
    return await _dio.get(ApiConfig.featuredProducts);
  }

  Future<Response> getDealProducts() async {
    return await _dio.get(ApiConfig.dealProducts);
  }

  Future<Response> searchProducts(
    String query, {
    int page = 1,
    int limit = 10,
  }) async {
    return await _dio.get(
      ApiConfig.search,
      queryParameters: {
        'search': query,
        'page': page,
        'limit': limit,
      },
    );
  }

  Future<Response> getProductReviews(String id) async {
    return await _dio.get(ApiConfig.productReviews(id));
  }

  Future<Response> addReview(
    String productId,
    Map<String, dynamic> data,
  ) async {
    return await _dio.post(
      ApiConfig.productReviews(productId),
      data: data,
    );
  }
}
