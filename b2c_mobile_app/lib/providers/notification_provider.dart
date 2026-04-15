import 'package:flutter/foundation.dart';
import 'package:b2c_mobile_app/models/notification_model.dart';
import 'package:b2c_mobile_app/services/notification_service.dart';

class NotificationProvider extends ChangeNotifier {
  final NotificationService _service = NotificationService();

  List<NotificationModel> _notifications = [];
  int _unreadCount = 0;
  bool _isLoading = false;
  String? _error;

  List<NotificationModel> get notifications => _notifications;
  int get unreadCount => _unreadCount;
  bool get isLoading => _isLoading;
  String? get error => _error;

  /// Fetches the list of notifications for the current user.
  Future<void> getNotifications() async {
    try {
      _isLoading = true;
      _error = null;
      notifyListeners();

      final response = await _service.getNotifications();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> list =
          data['notifications'] ?? (data is List ? data : []);

      _notifications = list
          .map((json) =>
              NotificationModel.fromJson(json as Map<String, dynamic>))
          .toList();
      _unreadCount = data['unreadCount'] as int? ?? 0;
    } catch (e) {
      _error = _extractErrorMessage(e);
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Marks a single notification as read by its ID.
  Future<void> markAsRead(String id) async {
    try {
      await _service.markAsRead(id);
      final index = _notifications.indexWhere((n) => n.id == id);
      if (index != -1) {
        _notifications[index] = _notifications[index].copyWith(isRead: true);
        _unreadCount = (_unreadCount - 1).clamp(0, _unreadCount);
        notifyListeners();
      }
    } catch (e) {
      _error = _extractErrorMessage(e);
      notifyListeners();
    }
  }

  /// Marks all notifications as read.
  Future<void> markAllAsRead() async {
    try {
      await _service.markAllAsRead();
      _notifications =
          _notifications.map((n) => n.copyWith(isRead: true)).toList();
      _unreadCount = 0;
      notifyListeners();
    } catch (e) {
      _error = _extractErrorMessage(e);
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
