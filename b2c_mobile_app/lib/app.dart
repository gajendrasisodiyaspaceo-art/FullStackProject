import 'dart:async';
import 'package:app_links/app_links.dart';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'config/app_theme.dart';
import 'config/routes.dart';
import 'providers/auth_provider.dart';
import 'providers/product_provider.dart';
import 'providers/cart_provider.dart';
import 'providers/category_provider.dart';
import 'providers/wishlist_provider.dart';
import 'providers/order_provider.dart';
import 'providers/settings_provider.dart';
import 'providers/return_provider.dart';
import 'providers/notification_provider.dart';
import 'models/order_model.dart';
import 'screens/returns/returns_screen.dart';
import 'screens/returns/return_detail_screen.dart';
import 'screens/returns/create_return_screen.dart';
import 'screens/splash/splash_screen.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/register_screen.dart';
import 'screens/auth/otp_screen.dart';
import 'screens/auth/forgot_password_screen.dart';
import 'screens/auth/reset_password_screen.dart';
import 'screens/home/home_screen.dart';
import 'screens/product/product_list_screen.dart';
import 'screens/product/product_detail_screen.dart';
import 'screens/cart/cart_screen.dart';
import 'screens/checkout/checkout_screen.dart';
import 'screens/orders/orders_screen.dart';
import 'screens/orders/order_detail_screen.dart';
import 'screens/wishlist/wishlist_screen.dart';
import 'screens/profile/profile_screen.dart';
import 'screens/profile/edit_profile_screen.dart';
import 'screens/profile/addresses_screen.dart';
import 'screens/search/search_screen.dart';
import 'screens/category/category_screen.dart';
import 'screens/settings/settings_screen.dart';
import 'screens/notifications/notifications_screen.dart';
import 'screens/product/reviews_screen.dart';
import 'screens/product/write_review_screen.dart';
import 'screens/chat/chat_support_screen.dart';
import 'screens/onboarding/onboarding_screen.dart';
import 'screens/settings/language_screen.dart';
import 'screens/settings/theme_screen.dart';
import 'screens/support/help_center_screen.dart';
import 'screens/support/privacy_policy_screen.dart';
import 'screens/support/terms_of_service_screen.dart';

class NaelStoreApp extends StatefulWidget {
  const NaelStoreApp({super.key});

  static final GlobalKey<NavigatorState> navigatorKey =
      GlobalKey<NavigatorState>();

  @override
  State<NaelStoreApp> createState() => _NaelStoreAppState();
}

class _NaelStoreAppState extends State<NaelStoreApp> {
  late final AppLinks _appLinks;
  StreamSubscription<Uri>? _linkSubscription;

  @override
  void initState() {
    super.initState();
    _appLinks = AppLinks();
    _initDeepLinks();
  }

  Future<void> _initDeepLinks() async {
    // Cold start is handled by _onGenerateRoute parsing the route name.
    // Only listen for warm start links (app already running).
    _linkSubscription = _appLinks.uriLinkStream.listen(_handleDeepLink);
  }

  void _handleDeepLink(Uri uri) {
    if (uri.host == 'reset-password' || uri.path == '/reset-password') {
      final token = uri.queryParameters['token'] ?? '';
      NaelStoreApp.navigatorKey.currentState?.pushNamed(
        AppRoutes.resetPassword,
        arguments: token,
      );
    }
  }

  @override
  void dispose() {
    _linkSubscription?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()..init()),
        ChangeNotifierProvider(create: (_) => ProductProvider()),
        ChangeNotifierProvider(create: (_) => CartProvider()),
        ChangeNotifierProvider(create: (_) => CategoryProvider()),
        ChangeNotifierProvider(create: (_) => WishlistProvider()),
        ChangeNotifierProvider(create: (_) => OrderProvider()),
        ChangeNotifierProvider(create: (_) => SettingsProvider()..init()),
        ChangeNotifierProvider(create: (_) => ReturnProvider()),
        ChangeNotifierProvider(create: (_) => NotificationProvider()),
      ],
      child: Consumer<SettingsProvider>(
        builder: (context, settingsProvider, _) {
          return MaterialApp(
            title: 'NAEL STORE',
            debugShowCheckedModeBanner: false,
            navigatorKey: NaelStoreApp.navigatorKey,
            theme: AppTheme.lightTheme,
            darkTheme: AppTheme.darkTheme,
            themeMode: settingsProvider.themeMode,
            initialRoute: AppRoutes.splash,
            onGenerateRoute: _onGenerateRoute,
          );
        },
      ),
    );
  }

  Route<dynamic>? _onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      case AppRoutes.splash:
        return MaterialPageRoute(builder: (_) => const SplashScreen());
      case AppRoutes.login:
        return MaterialPageRoute(builder: (_) => const LoginScreen());
      case AppRoutes.register:
        return MaterialPageRoute(builder: (_) => const RegisterScreen());
      case AppRoutes.otp:
        return MaterialPageRoute(
          builder: (_) => const OtpScreen(),
          settings: settings,
        );
      case AppRoutes.forgotPassword:
        return MaterialPageRoute(builder: (_) => const ForgotPasswordScreen());
      case AppRoutes.resetPassword:
        final token = settings.arguments as String? ?? '';
        return MaterialPageRoute(
          builder: (_) => ResetPasswordScreen(token: token),
        );
      case AppRoutes.home:
        return MaterialPageRoute(builder: (_) => const HomeScreen());
      case AppRoutes.productList:
        final args = settings.arguments as Map<String, dynamic>?;
        return MaterialPageRoute(
          builder: (_) => ProductListScreen(
            categoryId: args?['categoryId'] as String?,
            title: args?['title'] as String?,
          ),
          settings: settings,
        );
      case AppRoutes.productDetail:
        final productId = settings.arguments as String? ?? '';
        return MaterialPageRoute(
          builder: (_) => ProductDetailScreen(productId: productId),
        );
      case AppRoutes.cart:
        return MaterialPageRoute(builder: (_) => const CartScreen());
      case AppRoutes.checkout:
        return MaterialPageRoute(builder: (_) => const CheckoutScreen());
      case AppRoutes.orders:
        return MaterialPageRoute(builder: (_) => const OrdersScreen());
      case AppRoutes.orderDetail:
        final orderId = settings.arguments as String? ?? '';
        return MaterialPageRoute(
          builder: (_) => OrderDetailScreen(orderId: orderId),
        );
      case AppRoutes.wishlist:
        return MaterialPageRoute(builder: (_) => const WishlistScreen());
      case AppRoutes.profile:
        return MaterialPageRoute(builder: (_) => const ProfileScreen());
      case AppRoutes.editProfile:
        return MaterialPageRoute(builder: (_) => const EditProfileScreen());
      case AppRoutes.addresses:
        return MaterialPageRoute(builder: (_) => const AddressesScreen());
      case AppRoutes.search:
        return MaterialPageRoute(builder: (_) => const SearchScreen());
      case AppRoutes.categories:
        return MaterialPageRoute(builder: (_) => const CategoryScreen());
      case AppRoutes.settings:
        return MaterialPageRoute(builder: (_) => const SettingsScreen());
      case AppRoutes.notifications:
        return MaterialPageRoute(builder: (_) => const NotificationsScreen());
      case AppRoutes.reviews:
        final args = settings.arguments;
        if (args is Map<String, dynamic>) {
          return MaterialPageRoute(
            builder: (_) => ReviewsScreen(
              productId: args['productId'] as String? ?? '',
              averageRating: args['averageRating'] as double?,
              totalReviews: args['totalReviews'] as int?,
              productName: args['productName'] as String?,
              productImage: args['productImage'] as String?,
            ),
          );
        }
        return MaterialPageRoute(
          builder: (_) => ReviewsScreen(productId: args as String? ?? ''),
        );
      case AppRoutes.writeReview:
        final args = settings.arguments;
        if (args is Map<String, dynamic>) {
          return MaterialPageRoute(
            builder: (_) => WriteReviewScreen(
              productId: args['productId'] as String? ?? '',
              productName: args['productName'] as String?,
              productImage: args['productImage'] as String?,
            ),
          );
        }
        return MaterialPageRoute(
          builder: (_) => WriteReviewScreen(productId: args as String? ?? ''),
        );
      case AppRoutes.returns:
        return MaterialPageRoute(builder: (_) => const ReturnsScreen());
      case AppRoutes.returnDetail:
        final returnNumber = settings.arguments as String? ?? '';
        return MaterialPageRoute(
          builder: (_) => ReturnDetailScreen(returnNumber: returnNumber),
        );
      case AppRoutes.createReturn:
        final args = settings.arguments as Map<String, dynamic>;
        return MaterialPageRoute(
          builder: (_) => CreateReturnScreen(
            orderId: args['orderId'] as String,
            items: args['items'] as List<OrderItem>,
          ),
        );
      case AppRoutes.chatSupport:
        return MaterialPageRoute(builder: (_) => const ChatSupportScreen());
      case AppRoutes.onboarding:
        return MaterialPageRoute(builder: (_) => const OnboardingScreen());
      case AppRoutes.language:
        return MaterialPageRoute(builder: (_) => const LanguageScreen());
      case AppRoutes.theme:
        return MaterialPageRoute(builder: (_) => const ThemeScreen());
      case AppRoutes.helpCenter:
        return MaterialPageRoute(builder: (_) => const HelpCenterScreen());
      case AppRoutes.privacyPolicy:
        return MaterialPageRoute(builder: (_) => const PrivacyPolicyScreen());
      case AppRoutes.termsOfService:
        return MaterialPageRoute(builder: (_) => const TermsOfServiceScreen());
      default:
        // Handle deep link routes passed as initial route (e.g. /?token=...)
        final routeName = settings.name ?? '';
        final uri = Uri.tryParse(routeName);
        if (uri != null && uri.queryParameters.containsKey('token')) {
          final token = uri.queryParameters['token'] ?? '';
          return MaterialPageRoute(
            builder: (_) => ResetPasswordScreen(token: token),
          );
        }
        return MaterialPageRoute(
          builder: (_) => Scaffold(
            body: Center(child: Text('Route $routeName not found')),
          ),
        );
    }
  }
}
