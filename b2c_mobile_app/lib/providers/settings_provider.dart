import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:b2c_mobile_app/services/api_client.dart';

class SettingsProvider extends ChangeNotifier {
  static const _keyThemeMode = 'theme_mode';
  static const _keyPushNotifications = 'push_notifications';
  static const _keyEmailNotifications = 'email_notifications';
  static const _keyOrderUpdates = 'order_updates';
  static const _keyLanguage = 'language';
  static const _keyCurrency = 'currency';

  ThemeMode _themeMode = ThemeMode.dark;
  bool _pushNotifications = true;
  bool _emailNotifications = false;
  bool _orderUpdates = true;
  String _language = 'English';
  String _currency = 'SAR';

  ThemeMode get themeMode => _themeMode;
  bool get isDarkMode => _themeMode == ThemeMode.dark;
  bool get pushNotifications => _pushNotifications;
  bool get emailNotifications => _emailNotifications;
  bool get orderUpdates => _orderUpdates;
  String get language => _language;
  String get currency => _currency;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final themeName = prefs.getString(_keyThemeMode) ?? 'dark';
    _themeMode = themeName == 'light' ? ThemeMode.light : ThemeMode.dark;
    _pushNotifications = prefs.getBool(_keyPushNotifications) ?? true;
    _emailNotifications = prefs.getBool(_keyEmailNotifications) ?? false;
    _orderUpdates = prefs.getBool(_keyOrderUpdates) ?? true;
    _language = prefs.getString(_keyLanguage) ?? 'English';
    _currency = prefs.getString(_keyCurrency) ?? 'SAR';
    notifyListeners();
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    _themeMode = mode;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyThemeMode, mode == ThemeMode.light ? 'light' : 'dark');
  }

  Future<void> toggleDarkMode(bool isDark) async {
    await setThemeMode(isDark ? ThemeMode.dark : ThemeMode.light);
  }

  Future<void> setPushNotifications(bool value) async {
    _pushNotifications = value;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_keyPushNotifications, value);
    _syncNotificationPreferences();
  }

  Future<void> setEmailNotifications(bool value) async {
    _emailNotifications = value;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_keyEmailNotifications, value);
    _syncNotificationPreferences();
  }

  Future<void> setOrderUpdates(bool value) async {
    _orderUpdates = value;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_keyOrderUpdates, value);
    _syncNotificationPreferences();
  }

  Future<void> setLanguage(String lang) async {
    _language = lang;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyLanguage, lang);
  }

  Future<void> setCurrency(String curr) async {
    _currency = curr;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_keyCurrency, curr);
  }

  Future<void> _syncNotificationPreferences() async {
    try {
      final dio = ApiClient.instance.dio;
      await dio.put('/users/me/notification-preferences', data: {
        'push': _pushNotifications,
        'email': _emailNotifications,
        'orderUpdates': _orderUpdates,
      });
    } catch (e) {
      debugPrint('Failed to sync notification preferences: $e');
    }
  }
}
