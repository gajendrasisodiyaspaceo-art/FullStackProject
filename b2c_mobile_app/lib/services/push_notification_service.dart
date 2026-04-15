import 'dart:async';
import 'dart:convert';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:b2c_mobile_app/app.dart';
import 'package:b2c_mobile_app/config/api_config.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

const _androidChannel = AndroidNotificationChannel(
  'high_importance_channel',
  'High Importance Notifications',
  description: 'Used for order updates and important alerts',
  importance: Importance.high,
);

class PushNotificationService {
  PushNotificationService._();
  static final PushNotificationService instance = PushNotificationService._();

  final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _localNotifications =
      FlutterLocalNotificationsPlugin();
  StreamSubscription<String>? _tokenRefreshSub;
  StreamSubscription<RemoteMessage>? _foregroundSub;
  bool _initialized = false;
  int _notificationId = 0;
  String? _currentToken;

  /// Initializes FCM: requests permission, gets token, registers with backend,
  /// and sets up listeners. Call after the user is authenticated.
  Future<void> init() async {
    if (_initialized) return;

    try {
      // Request notification permission
      final settings = await _messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
      );

      if (settings.authorizationStatus == AuthorizationStatus.denied) {
        debugPrint('PushNotificationService: permission denied');
        return;
      }

      // Set up local notifications
      await _initLocalNotifications();

      // Get and register FCM token
      final token = await _messaging.getToken();
      if (token != null) {
        _currentToken = token;
        await _registerToken(token);
      }

      // Listen for token refresh — delete old token before registering new one
      _tokenRefreshSub = _messaging.onTokenRefresh.listen((newToken) async {
        if (_currentToken != null) {
          try {
            await ApiClient.instance.dio.delete(
              ApiConfig.fcmToken,
              data: {'token': _currentToken},
            );
          } catch (_) {}
        }
        _currentToken = newToken;
        _registerToken(newToken).catchError((_) {});
      });

      // Handle foreground messages
      _foregroundSub =
          FirebaseMessaging.onMessage.listen(_handleForegroundMessage);

      // Handle notification tap when app is in background
      FirebaseMessaging.onMessageOpenedApp.listen(_handleMessageTap);

      // Handle notification tap from terminated state
      final initialMessage = await _messaging.getInitialMessage();
      if (initialMessage != null) {
        _handleMessageTap(initialMessage);
      }

      _initialized = true;
      debugPrint('PushNotificationService: initialized');
    } catch (e) {
      debugPrint('PushNotificationService.init error: $e');
    }
  }

  /// Unregisters FCM token from backend and cancels listeners. Call on logout.
  Future<void> clearToken() async {
    try {
      final token = await _messaging.getToken();
      if (token != null) {
        await ApiClient.instance.dio.delete(
          ApiConfig.fcmToken,
          data: {'token': token},
        );
      }
    } catch (e) {
      debugPrint('PushNotificationService.clearToken error: $e');
    } finally {
      _tokenRefreshSub?.cancel();
      _tokenRefreshSub = null;
      _foregroundSub?.cancel();
      _foregroundSub = null;
      _initialized = false;
    }
  }

  Future<void> _initLocalNotifications() async {
    const androidSettings =
        AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings();
    const initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );
    await _localNotifications.initialize(
      initSettings,
      onDidReceiveNotificationResponse: _onLocalNotificationTap,
    );

    // Create the notification channel on Android
    await _localNotifications
        .resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>()
        ?.createNotificationChannel(_androidChannel);
  }

  void _onLocalNotificationTap(NotificationResponse response) {
    if (response.payload == null) return;
    try {
      final data = jsonDecode(response.payload!) as Map<String, dynamic>;
      _navigateFromData(data);
    } catch (e) {
      debugPrint('PushNotificationService: payload parse error — $e');
    }
  }

  /// Sends the FCM token to the backend for storage.
  Future<void> _registerToken(String token) async {
    try {
      await ApiClient.instance.dio.post(
        ApiConfig.fcmToken,
        data: {'token': token},
      );
      debugPrint('PushNotificationService: token registered');
    } catch (e) {
      debugPrint('PushNotificationService._registerToken error: $e');
    }
  }

  void _handleForegroundMessage(RemoteMessage message) {
    debugPrint(
      'PushNotificationService: foreground message — ${message.notification?.title}',
    );

    final notification = message.notification;
    if (notification == null) return;

    _localNotifications.show(
      _notificationId++,
      notification.title,
      notification.body,
      NotificationDetails(
        android: AndroidNotificationDetails(
          _androidChannel.id,
          _androidChannel.name,
          channelDescription: _androidChannel.description,
          importance: Importance.high,
          priority: Priority.high,
          icon: '@mipmap/ic_launcher',
        ),
      ),
      payload: jsonEncode(message.data),
    );
  }

  void _handleMessageTap(RemoteMessage message) {
    debugPrint(
      'PushNotificationService: message tap — ${message.data}',
    );
    _navigateFromData(message.data);
  }

  /// Shared routing logic — mirrors `NotificationsScreen._onNotificationTap`.
  void _navigateFromData(Map<String, dynamic> data) {
    final navigator = NaelStoreApp.navigatorKey.currentState;
    if (navigator == null) return;

    final type = data['type'] as String? ?? '';

    switch (type) {
      case 'return_created':
      case 'return_updated':
        final returnNumber = data['returnNumber'] as String?;
        if (returnNumber != null) {
          navigator.pushNamed(AppRoutes.returnDetail, arguments: returnNumber);
        }
        break;
      case 'review_approved':
      case 'review_rejected':
        final productId = data['productId'] as String?;
        if (productId != null) {
          navigator.pushNamed(AppRoutes.productDetail, arguments: productId);
        }
        break;
      case 'welcome':
        navigator.pushNamed(AppRoutes.home);
        break;
      default:
        // order_placed, order_shipped, order_delivered, order_cancelled,
        // payment_confirmed, payment_failed, etc.
        final orderId =
            data['relatedOrder'] as String? ?? data['orderId'] as String?;
        if (orderId != null) {
          navigator.pushNamed(AppRoutes.orderDetail, arguments: orderId);
        }
        break;
    }
  }
}
