import 'package:flutter/foundation.dart';
import 'package:b2c_mobile_app/models/product_model.dart';
import 'package:b2c_mobile_app/services/product_service.dart';

class ProductProvider extends ChangeNotifier {
  final ProductService _productService = ProductService();

  List<ProductModel> _products = [];
  List<ProductModel> _featuredProducts = [];
  List<ProductModel> _dealProducts = [];
  ProductModel? _selectedProduct;
  bool _isLoading = false;
  String? _error;
  int _currentPage = 1;
  bool _hasMore = true;

  // Current filter state for loadMore support
  String? _currentCategory;
  String? _currentSort;
  double? _currentMinPrice;
  double? _currentMaxPrice;

  List<ProductModel> get products => _products;
  List<ProductModel> get featuredProducts => _featuredProducts;
  List<ProductModel> get dealProducts => _dealProducts;
  ProductModel? get selectedProduct => _selectedProduct;
  bool get isLoading => _isLoading;
  String? get error => _error;
  int get currentPage => _currentPage;
  bool get hasMore => _hasMore;

  /// Fetches products with optional filters. Supports pagination by appending
  /// results to the existing products list.
  Future<void> getProducts({
    String? category,
    String? sort,
    double? minPrice,
    double? maxPrice,
  }) async {
    try {
      _isLoading = true;
      _error = null;

      // Store current filters for loadMore
      _currentCategory = category;
      _currentSort = sort;
      _currentMinPrice = minPrice;
      _currentMaxPrice = maxPrice;

      notifyListeners();

      final response = await _productService.getProducts(
        page: _currentPage,
        category: category,
        sort: sort,
        minPrice: minPrice,
        maxPrice: maxPrice,
      );

      final data = response.data['data'] ?? response.data;
      final List<dynamic> productList =
          data is List ? data : (data['products'] ?? data['items'] ?? []);

      final newProducts = productList
          .map((json) => ProductModel.fromJson(json as Map<String, dynamic>))
          .toList();

      if (_currentPage == 1) {
        _products = newProducts;
      } else {
        _products.addAll(newProducts);
      }

      // Determine if there are more pages
      _hasMore = newProducts.length >= 10;
      final meta = response.data is Map ? response.data['meta'] : null;
      if (meta is Map<String, dynamic>) {
        final totalPages = meta['totalPages'] as int?;
        final total = meta['total'] as int?;
        if (totalPages != null) {
          _hasMore = _currentPage < totalPages;
        } else if (total != null) {
          _hasMore = _products.length < total;
        }
      }
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetches featured products for the home screen.
  Future<void> getFeaturedProducts() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _productService.getFeaturedProducts();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> productList = data is List ? data : (data['products'] ?? []);

      _featuredProducts = productList
          .map((json) => ProductModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetches current deal products.
  Future<void> getDealProducts() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _productService.getDealProducts();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> productList = data is List ? data : (data['products'] ?? []);

      _dealProducts = productList
          .map((json) => ProductModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetches a single product's full details by ID.
  Future<void> getProductDetail(String id) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _productService.getProductDetail(id);
      final data = response.data['data'] ?? response.data;

      _selectedProduct = ProductModel.fromJson(data as Map<String, dynamic>);
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Searches products by query string. Returns results directly without
  /// modifying the main products list.
  Future<List<ProductModel>> searchProducts(String query) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _productService.searchProducts(query);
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

  /// Loads the next page of products using current filter parameters.
  Future<void> loadMore() async {
    if (_isLoading || !_hasMore) return;

    _currentPage++;
    await getProducts(
      category: _currentCategory,
      sort: _currentSort,
      minPrice: _currentMinPrice,
      maxPrice: _currentMaxPrice,
    );
  }

  /// Resets pagination to page 1, clears the products list, and fetches fresh.
  Future<void> refresh({
    String? category,
    String? sort,
    double? minPrice,
    double? maxPrice,
  }) async {
    _currentPage = 1;
    _products = [];
    _hasMore = true;
    await getProducts(
      category: category ?? _currentCategory,
      sort: sort ?? _currentSort,
      minPrice: minPrice ?? _currentMinPrice,
      maxPrice: maxPrice ?? _currentMaxPrice,
    );
  }

  /// Clears the selected product.
  void clearSelectedProduct() {
    _selectedProduct = null;
    notifyListeners();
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
          if (data['message'] is String) return data['message'] as String;
          final error = data['error'];
          if (error is Map<String, dynamic> && error['message'] is String) {
            return error['message'] as String;
          }
          return e.toString();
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
