import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class WishlistService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> getWishlist() async {
    return await _dio.get(ApiConfig.wishlist);
  }

  Future<Response> addToWishlist(String productId) async {
    return await _dio.post(ApiConfig.wishlistToggle(productId));
  }

  Future<Response> removeFromWishlist(String productId) async {
    return await _dio.delete(ApiConfig.wishlistToggle(productId));
  }

  /// @deprecated Use addToWishlist/removeFromWishlist instead
  Future<Response> toggleWishlist(String productId) async {
    return await _dio.post(ApiConfig.wishlistToggle(productId));
  }
}
