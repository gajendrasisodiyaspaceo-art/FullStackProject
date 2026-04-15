import 'package:flutter/foundation.dart';
import 'package:b2c_mobile_app/models/order_model.dart';
import 'package:b2c_mobile_app/services/order_service.dart';

class OrderProvider extends ChangeNotifier {
  final OrderService _orderService = OrderService();

  List<OrderModel> _orders = [];
  OrderModel? _selectedOrder;
  bool _isLoading = false;
  String? _error;

  List<OrderModel> get orders => _orders;
  OrderModel? get selectedOrder => _selectedOrder;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Fetches the list of orders for the current user.
  Future<void> getOrders() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _orderService.getOrders();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> orderList = data is List ? data : (data['orders'] ?? []);

      _orders = orderList
          .map((json) => OrderModel.fromJson(json as Map<String, dynamic>))
          .toList();
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Fetches detailed information for a single order by ID.
  Future<void> getOrderDetail(String id) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _orderService.getOrderDetail(id);
      final data = response.data['data'] ?? response.data;

      _selectedOrder = OrderModel.fromJson(data as Map<String, dynamic>);
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Creates a new order with the given data. Returns the created order
  /// on success, or null on failure.
  Future<OrderModel?> createOrder(Map<String, dynamic> data) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _orderService.createOrder(data);
      final responseData = response.data['data'] ?? response.data;

      final order = OrderModel.fromJson(responseData as Map<String, dynamic>);

      // Add the new order to the beginning of the orders list
      _orders.insert(0, order);

      return order;
    } catch (e) {
      _error = _extractErrorMessage(e);
      return null;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Cancels an order by ID with an optional reason.
  /// Refreshes the orders list after cancellation.
  Future<void> cancelOrder(String id, {String? reason}) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      await _orderService.cancelOrder(id, reason: reason);

      // Refresh the orders list to reflect the cancellation
      await getOrders();
    } catch (e) {
      _error = _extractErrorMessage(e);
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Gets tracking information for a specific order.
  /// Updates the selectedOrder with the tracking data if available.
  Future<Map<String, dynamic>?> trackOrder(String id) async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _orderService.trackOrder(id);
      final data = response.data['data'] ?? response.data;

      return data as Map<String, dynamic>;
    } catch (e) {
      _error = _extractErrorMessage(e);
      return null;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Clears the selected order.
  void clearSelectedOrder() {
    _selectedOrder = null;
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
