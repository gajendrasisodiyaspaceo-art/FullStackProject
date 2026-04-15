import 'package:flutter/foundation.dart';
import 'package:b2c_mobile_app/models/category_model.dart';
import 'package:b2c_mobile_app/models/product_model.dart';
import 'package:b2c_mobile_app/services/category_service.dart';

class CategoryProvider extends ChangeNotifier {
  final CategoryService _categoryService = CategoryService();

  List<CategoryModel> _categories = [];
  bool _isLoading = false;
  String? _error;

  List<CategoryModel> get categories => _categories;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Fetches the full category tree from the server.
  Future<void> getCategories() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _categoryService.getCategories();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> categoryList = data is List ? data : (data['categories'] ?? []);

      _categories = categoryList
          .map((json) => CategoryModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetches products belonging to a specific category.
  /// Delegates to the category service endpoint.
  Future<List<ProductModel>> getCategoryProducts(String categoryId) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _categoryService.getCategoryProducts(categoryId);
      final data = response.data['data'] ?? response.data;
      final List<dynamic> productList = data is List ? data : (data['products'] ?? []);

      return productList
          .map((json) => ProductModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      _error = _extractErrorMessage(e);
      return [];
    } finally {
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
