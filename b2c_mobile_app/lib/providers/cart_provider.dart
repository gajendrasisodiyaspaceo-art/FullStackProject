import 'package:flutter/foundation.dart';
import 'package:b2c_mobile_app/models/cart_model.dart';
import 'package:b2c_mobile_app/services/cart_service.dart';

class CartProvider extends ChangeNotifier {
  final CartService _cartService = CartService();

  CartModel? _cart;
  bool _isLoading = false;
  String? _error;

  CartModel? get cart => _cart;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Returns the total number of items in the cart (sum of quantities).
  int get itemCount => _cart?.itemCount ?? 0;

  /// Returns the total price of the cart.
  double get total => _cart?.total ?? 0.0;

  /// Fetches the current cart from the server.
  Future<void> getCart() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _cartService.getCart();
      final data = response.data['data'] ?? response.data;

      _cart = CartModel.fromJson(data as Map<String, dynamic>);
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Adds a product to the cart with the specified quantity.
  /// Optionally accepts a variantId for product variants.
  /// Returns true if the item was added successfully.
  Future<bool> addToCart(
    String productId,
    int quantity, {
    String? variantId,
  }) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _cartService.addToCart(productId, quantity, variantId: variantId);
      await getCart();
      return true;
    } catch (e) {
      _error = _extractErrorMessage(e);
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Updates the quantity of a specific cart item.
  Future<void> updateQuantity(String itemId, int quantity) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _cartService.updateCartItem(itemId, quantity);
      await getCart();
    } catch (e) {
      _error = _extractErrorMessage(e);
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Removes a specific item from the cart.
  Future<void> removeItem(String itemId) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _cartService.removeCartItem(itemId);
      await getCart();
    } catch (e) {
      _error = _extractErrorMessage(e);
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Clears all items from the cart.
  Future<void> clearCart() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _cartService.clearCart();
      _cart = null;
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Applies a coupon code to the cart.
  Future<void> applyCoupon(String code) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _cartService.applyCoupon(code);
      await getCart();
    } catch (e) {
      _error = _extractErrorMessage(e);
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Removes the currently applied coupon from the cart.
  Future<void> removeCoupon() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _cartService.removeCoupon();
      await getCart();
    } catch (e) {
      _error = _extractErrorMessage(e);
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Clears any currently stored error message.
  void clearError() {
    _error = null;
    notifyListeners();
  }

  /// Extracts a human-readable error message from an exception.
  String _extractErrorMessage(dynamic e) {
    try {
      final dynamic dioError = e;
      if (dioError.response?.data != null) {
        final data = dioError.response!.data;
        if (data is Map<String, dynamic>) {
          return data['message'] as String? ??
              data['error'] as String? ??
              e.toString();
        }
      }
      if (dioError.message != null) {
        return dioError.message as String;
      }
    } catch (_) {
      // Fall through to default
    }
    return e.toString();
  }
}
