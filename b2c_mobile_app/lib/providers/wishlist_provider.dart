import 'package:flutter/foundation.dart';
import 'package:b2c_mobile_app/models/product_model.dart';
import 'package:b2c_mobile_app/services/wishlist_service.dart';

class WishlistProvider extends ChangeNotifier {
  final WishlistService _wishlistService = WishlistService();

  List<ProductModel> _wishlistItems = [];
  final Set<String> _wishlistIds = {};
  bool _isLoading = false;
  String? _error;

  List<ProductModel> get wishlistItems => _wishlistItems;
  Set<String> get wishlistIds => _wishlistIds;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Fetches the user's wishlist from the server and populates
  /// both the items list and the IDs set for quick lookup.
  Future<void> getWishlist() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _wishlistService.getWishlist();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> itemList = data is List ? data : (data['items'] ?? data['products'] ?? []);

      _wishlistItems = itemList.map((item) {
        // API returns { product: {...} } wrapper — extract the product
        if (item is Map<String, dynamic> && item.containsKey('product') && item['product'] is Map<String, dynamic>) {
          return ProductModel.fromJson(item['product'] as Map<String, dynamic>);
        }
        return ProductModel.fromJson(item as Map<String, dynamic>);
      }).toList();

      _wishlistIds.clear();
      for (final item in _wishlistItems) {
        _wishlistIds.add(item.id);
      }
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Toggles a product in the wishlist. Optimistically updates the local
  /// wishlistIds set before making the API call. If the API call fails,
  /// the optimistic update is rolled back.
  Future<void> toggleWishlist(String productId) async {
    final wasInWishlist = _wishlistIds.contains(productId);

    try {
      _error = null;

      // Optimistic update
      if (wasInWishlist) {
        _wishlistIds.remove(productId);
        _wishlistItems.removeWhere((item) => item.id == productId);
      } else {
        _wishlistIds.add(productId);
      }
      notifyListeners();

      if (wasInWishlist) {
        await _wishlistService.removeFromWishlist(productId);
      } else {
        await _wishlistService.addToWishlist(productId);
      }

      // Refresh the full wishlist to ensure consistency with the server
      await getWishlist();
    } catch (e) {
      // Rollback optimistic update on failure
      if (wasInWishlist) {
        _wishlistIds.add(productId);
      } else {
        _wishlistIds.remove(productId);
        _wishlistItems.removeWhere((item) => item.id == productId);
      }
      _error = _extractErrorMessage(e);
      notifyListeners();
    }
  }

  /// Returns whether a product is currently in the wishlist.
  bool isInWishlist(String productId) {
    return _wishlistIds.contains(productId);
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
