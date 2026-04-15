import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/models/product_model.dart';
import 'package:b2c_mobile_app/providers/product_provider.dart';
import 'package:b2c_mobile_app/providers/category_provider.dart';
import 'package:b2c_mobile_app/providers/cart_provider.dart';
import 'package:b2c_mobile_app/providers/wishlist_provider.dart';
import 'package:b2c_mobile_app/providers/notification_provider.dart';
import 'package:b2c_mobile_app/widgets/home/category_slider.dart';
import 'package:b2c_mobile_app/widgets/home/deal_banner.dart';
import 'package:b2c_mobile_app/widgets/product/product_grid.dart';
import 'package:b2c_mobile_app/screens/category/category_screen.dart';
import 'package:b2c_mobile_app/screens/cart/cart_screen.dart';
import 'package:b2c_mobile_app/screens/wishlist/wishlist_screen.dart';
import 'package:b2c_mobile_app/screens/profile/profile_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentIndex = 0;

  final List<Widget> _pages = const [
    _HomeContent(),
    CategoryScreen(),
    CartScreen(),
    WishlistScreen(),
    ProfileScreen(),
  ];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadInitialData();
    });
  }

  Future<void> _loadInitialData() async {
    final productProvider = context.read<ProductProvider>();
    final categoryProvider = context.read<CategoryProvider>();
    final cartProvider = context.read<CartProvider>();
    final wishlistProvider = context.read<WishlistProvider>();
    final notificationProvider = context.read<NotificationProvider>();

    await Future.wait([
      categoryProvider.getCategories(),
      productProvider.getFeaturedProducts(),
      productProvider.getDealProducts(),
      cartProvider.getCart(),
      wishlistProvider.getWishlist(),
      notificationProvider.getNotifications(),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: _currentIndex == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) {
          setState(() {
            _currentIndex = 0;
          });
        }
      },
      child: Scaffold(
      backgroundColor: AppColors.background,
      body: IndexedStack(
        index: _currentIndex,
        children: _pages,
      ),
      bottomNavigationBar: Consumer<CartProvider>(
        builder: (context, cartProvider, child) {
          return BottomNavigationBar(
            currentIndex: _currentIndex,
            onTap: (index) {
              setState(() {
                _currentIndex = index;
              });
            },
            backgroundColor: AppColors.surface,
            selectedItemColor: AppColors.gold,
            unselectedItemColor: AppColors.textMuted,
            type: BottomNavigationBarType.fixed,
            elevation: 0,
            selectedLabelStyle: GoogleFonts.inter(
              fontSize: 12,
              fontWeight: FontWeight.w500,
            ),
            unselectedLabelStyle: GoogleFonts.inter(
              fontSize: 12,
            ),
            items: [
              const BottomNavigationBarItem(
                icon: Icon(Icons.home_outlined),
                activeIcon: Icon(Icons.home),
                label: 'Home',
              ),
              const BottomNavigationBarItem(
                icon: Icon(Icons.grid_view_outlined),
                activeIcon: Icon(Icons.grid_view),
                label: 'Categories',
              ),
              BottomNavigationBarItem(
                icon: Badge(
                  isLabelVisible: cartProvider.itemCount > 0,
                  label: Text(
                    cartProvider.itemCount.toString(),
                    style: GoogleFonts.inter(
                      color: AppColors.background,
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  backgroundColor: AppColors.gold,
                  child: const Icon(Icons.shopping_bag_outlined),
                ),
                activeIcon: Badge(
                  isLabelVisible: cartProvider.itemCount > 0,
                  label: Text(
                    cartProvider.itemCount.toString(),
                    style: GoogleFonts.inter(
                      color: AppColors.background,
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  backgroundColor: AppColors.gold,
                  child: const Icon(Icons.shopping_bag),
                ),
                label: 'Cart',
              ),
              const BottomNavigationBarItem(
                icon: Icon(Icons.favorite_border),
                activeIcon: Icon(Icons.favorite),
                label: 'Wishlist',
              ),
              const BottomNavigationBarItem(
                icon: Icon(Icons.person_outline),
                activeIcon: Icon(Icons.person),
                label: 'Profile',
              ),
            ],
          );
        },
      ),
    ),
    );
  }
}

class _HomeContent extends StatelessWidget {
  const _HomeContent();

  Future<void> _onRefresh(BuildContext context) async {
    final productProvider = context.read<ProductProvider>();
    final categoryProvider = context.read<CategoryProvider>();
    final wishlistProvider = context.read<WishlistProvider>();

    await Future.wait([
      categoryProvider.getCategories(),
      productProvider.getFeaturedProducts(),
      productProvider.getDealProducts(),
      wishlistProvider.getWishlist(),
    ]);
  }

  void _navigateToProductDetail(BuildContext context, ProductModel product) {
    Navigator.pushNamed(
      context,
      AppRoutes.productDetail,
      arguments: product.id,
    );
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      color: AppColors.gold,
      backgroundColor: AppColors.surface,
      onRefresh: () => _onRefresh(context),
      child: Consumer3<ProductProvider, CategoryProvider, WishlistProvider>(
        builder: (context, productProvider, categoryProvider, wishlistProvider, child) {
          return CustomScrollView(
            slivers: [
              // App Bar
              SliverAppBar(
                floating: true,
                snap: true,
                expandedHeight: 0,
                backgroundColor: AppColors.background,
                elevation: 0,
                title: Row(
                  children: [
                    Container(
                      width: 32,
                      height: 32,
                      decoration: BoxDecoration(
                        border: Border.all(
                          color: AppColors.gold,
                          width: 1.5,
                        ),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Center(
                        child: Text(
                          'N',
                          style: GoogleFonts.playfairDisplay(
                            color: AppColors.gold,
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'NAEL STORE',
                      style: GoogleFonts.playfairDisplay(
                        color: AppColors.textPrimary,
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const Spacer(),
                    Consumer<NotificationProvider>(
                      builder: (context, notifProvider, _) {
                        return IconButton(
                          onPressed: () {
                            Navigator.pushNamed(
                                context, AppRoutes.notifications);
                          },
                          icon: Badge(
                            isLabelVisible: notifProvider.unreadCount > 0,
                            label: Text(
                              notifProvider.unreadCount.toString(),
                              style: GoogleFonts.inter(
                                color: AppColors.background,
                                fontSize: 10,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                            backgroundColor: AppColors.gold,
                            child: const Icon(
                              Icons.notifications_outlined,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        );
                      },
                    ),
                  ],
                ),
                automaticallyImplyLeading: false,
              ),

              // Search Bar (fake - navigates to search screen)
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: GestureDetector(
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.search);
                    },
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                      decoration: BoxDecoration(
                        color: AppColors.surface,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: AppColors.border,
                          width: 0.5,
                        ),
                      ),
                      child: Row(
                        children: [
                          const Icon(
                            Icons.search,
                            color: AppColors.textMuted,
                            size: 20,
                          ),
                          const SizedBox(width: 12),
                          Text(
                            'Search products...',
                            style: GoogleFonts.inter(
                              color: AppColors.textMuted,
                              fontSize: 14,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),

              // Categories Section
              SliverToBoxAdapter(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const SizedBox(height: 24),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      child: Text(
                        'Categories',
                        style: GoogleFonts.playfairDisplay(
                          color: AppColors.textPrimary,
                          fontSize: 20,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                    CategorySlider(
                      categories: categoryProvider.categories,
                      onCategoryTap: (category) {
                        Navigator.pushNamed(
                          context,
                          AppRoutes.productList,
                          arguments: {
                            'categoryId': category.id,
                            'title': category.name,
                          },
                        );
                      },
                    ),
                  ],
                ),
              ),

              // Deal Banner
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.only(top: 24, left: 16, right: 16),
                  child: DealBanner(
                    title: 'Summer Collection',
                    subtitle: 'Up to 50% off on selected items',
                    onTap: () {
                      Navigator.pushNamed(
                        context,
                        AppRoutes.productList,
                        arguments: {
                          'title': 'Today\'s Deals',
                        },
                      );
                    },
                  ),
                ),
              ),

              // Featured Products Header
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.only(top: 24, left: 16, right: 16),
                  child: Row(
                    children: [
                      Text(
                        'Featured',
                        style: GoogleFonts.playfairDisplay(
                          color: AppColors.textPrimary,
                          fontSize: 20,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const Spacer(),
                      GestureDetector(
                        onTap: () {
                          Navigator.pushNamed(
                            context,
                            AppRoutes.productList,
                            arguments: {
                              'title': 'Featured',
                            },
                          );
                        },
                        child: Text(
                          'See All',
                          style: GoogleFonts.inter(
                            color: AppColors.gold,
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // Featured Products Grid
              SliverPadding(
                padding: const EdgeInsets.only(left: 16, right: 16, top: 4),
                sliver: SliverToBoxAdapter(
                  child: ProductGrid(
                    products: productProvider.featuredProducts.take(4).toList(),
                    isLoading: productProvider.isLoading && productProvider.featuredProducts.isEmpty,
                    wishlistIds: wishlistProvider.wishlistIds,
                    onProductTap: (product) => _navigateToProductDetail(context, product),
                    onWishlistTap: (productId) {
                      wishlistProvider.toggleWishlist(productId);
                    },
                  ),
                ),
              ),

              // Today's Deals Header
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.only(top: 24, left: 16, right: 16),
                  child: Row(
                    children: [
                      Text(
                        'Today\'s Deals',
                        style: GoogleFonts.playfairDisplay(
                          color: AppColors.textPrimary,
                          fontSize: 20,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const Spacer(),
                      GestureDetector(
                        onTap: () {
                          Navigator.pushNamed(
                            context,
                            AppRoutes.productList,
                            arguments: {
                              'title': 'Today\'s Deals',
                            },
                          );
                        },
                        child: Text(
                          'See All',
                          style: GoogleFonts.inter(
                            color: AppColors.gold,
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // Deal Products Grid
              SliverPadding(
                padding: const EdgeInsets.only(left: 16, right: 16, top: 4),
                sliver: SliverToBoxAdapter(
                  child: ProductGrid(
                    products: productProvider.dealProducts.take(4).toList(),
                    isLoading: productProvider.isLoading && productProvider.dealProducts.isEmpty,
                    wishlistIds: wishlistProvider.wishlistIds,
                    onProductTap: (product) => _navigateToProductDetail(context, product),
                    onWishlistTap: (productId) {
                      wishlistProvider.toggleWishlist(productId);
                    },
                  ),
                ),
              ),

              // Bottom spacing for navigation bar
              const SliverToBoxAdapter(
                child: SizedBox(height: 100),
              ),
            ],
          );
        },
      ),
    );
  }
}
