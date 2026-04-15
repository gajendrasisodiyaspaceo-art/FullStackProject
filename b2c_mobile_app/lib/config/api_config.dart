import 'package:flutter/foundation.dart' show kIsWeb, defaultTargetPlatform, TargetPlatform;

class ApiConfig {
  // Local network IP — devices must be on same WiFi
  static String get baseUrl {
    return 'https://untethered-botchedly-kasie.ngrok-free.dev/api/v1';
  }

  /// Server root URL (without /api/v1) for resolving relative asset paths.
  static String get serverUrl => baseUrl.replaceAll('/api/v1', '');

  /// Resolves an image path to a full URL. If the path is already absolute,
  /// returns it as-is. If relative (e.g. /uploads/...), prepends the server URL.
  static String resolveImageUrl(String path) {
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    final prefix = path.startsWith('/') ? '' : '/';
    return '$serverUrl$prefix$path';
  }

  // Auth
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String socialLogin = '/auth/social-login';
  static const String sendOtp = '/auth/send-otp';
  static const String verifyOtp = '/auth/verify-otp';
  static const String forgotPassword = '/auth/forgot-password';
  static const String resetPassword = '/auth/reset-password';
  static const String refreshToken = '/auth/refresh-token';
  static const String logout = '/auth/logout';
  static const String profile = '/users/me';

  // Products
  static const String products = '/products';
  static const String featuredProducts = '/products/featured';
  static const String dealProducts = '/products/deals';
  static String productDetail(String id) => '/products/id/$id';
  static String productReviews(String id) => '/products/$id/reviews';
  static String productVariants(String id) => '/products/$id/variants';

  // Categories
  static const String categories = '/categories';
  static String categoryBySlug(String slug) => '/categories/$slug';
  static String categoryProducts(String id) => '/categories/$id/products';

  // Cart
  static const String cart = '/cart';
  static const String cartAdd = '/cart/items';
  static String cartUpdate(String itemId) => '/cart/items/$itemId';
  static String cartRemove(String itemId) => '/cart/items/$itemId';
  static const String cartClear = '/cart';
  static const String applyCoupon = '/cart/coupon';
  static const String removeCoupon = '/cart/coupon';

  // Wishlist
  static const String wishlist = '/wishlist';
  static String wishlistToggle(String productId) => '/wishlist/$productId';

  // Orders
  static const String orders = '/orders';
  static String orderDetail(String id) => '/orders/$id';
  static String orderCancel(String id) => '/orders/$id/cancel';
  static String orderTrack(String id) => '/orders/$id/track';

  // Addresses
  static const String addresses = '/users/me/addresses';
  static String addressDetail(String id) => '/users/me/addresses/$id';
  static String addressSetDefault(String id) => '/users/me/addresses/$id/default';

  // User
  static const String updateProfile = '/users/me';
  static const String changePassword = '/users/me/password';

  // Payments
  static const String createPayment = '/payments/create';
  static const String verifyPayment = '/payments/verify';

  // Notifications
  static const String notifications = '/notifications';
  static String notificationRead(String id) => '/notifications/$id/read';
  static const String notificationsReadAll = '/notifications/read-all';

  // Returns
  static const String returns = '/returns';
  static String returnByNumber(String num) => '/returns/$num';

  // User Preferences
  static const String notificationPreferences = '/users/me/notification-preferences';
  static const String fcmToken = '/users/me/fcm-token';

  // Search
  static const String search = '/products';
}
