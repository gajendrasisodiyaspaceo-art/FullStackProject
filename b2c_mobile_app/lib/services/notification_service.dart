import 'package:dio/dio.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class NotificationService {
  final Dio _dio = ApiClient.instance.dio;

  Future<Response> getNotifications({int page = 1, int limit = 20}) async {
    return await _dio.get(
      '/notifications',
      queryParameters: {'page': page, 'limit': limit},
    );
  }

  Future<Response> markAsRead(String id) async {
    return await _dio.put('/notifications/$id/read');
  }

  Future<Response> markAllAsRead() async {
    return await _dio.put('/notifications/read-all');
  }

  Future<Response> deleteNotification(String id) async {
    return await _dio.delete('/notifications/$id');
  }
}
