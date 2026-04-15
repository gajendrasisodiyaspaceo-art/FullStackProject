import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class CartService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> getCart() async {
    return await _dio.get(ApiConfig.cart);
  }

  Future<Response> addToCart(
    String productId,
    int quantity, {
    String? variantId,
  }) async {
    final data = <String, dynamic>{
      'productId': productId,
      'quantity': quantity,
    };

    if (variantId != null) data['variantId'] = variantId;

    return await _dio.post(
      ApiConfig.cartAdd,
      data: data,
    );
  }

  Future<Response> updateCartItem(String itemId, int quantity) async {
    return await _dio.put(
      ApiConfig.cartUpdate(itemId),
      data: {
        'quantity': quantity,
      },
    );
  }

  Future<Response> removeCartItem(String itemId) async {
    return await _dio.delete(
      ApiConfig.cartRemove(itemId),
    );
  }

  Future<Response> clearCart() async {
    return await _dio.delete(ApiConfig.cartClear);
  }

  Future<Response> applyCoupon(String code) async {
    return await _dio.post(
      ApiConfig.applyCoupon,
      data: {
        'code': code,
      },
    );
  }

  Future<Response> removeCoupon() async {
    return await _dio.delete(ApiConfig.removeCoupon);
  }
}
