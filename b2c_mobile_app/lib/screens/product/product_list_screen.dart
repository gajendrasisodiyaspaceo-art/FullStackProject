import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/providers/product_provider.dart';
import 'package:b2c_mobile_app/providers/wishlist_provider.dart';
import 'package:b2c_mobile_app/widgets/product/product_grid.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';

class ProductListScreen extends StatefulWidget {
  final String? categoryId;
  final String? title;

  const ProductListScreen({
    super.key,
    this.categoryId,
    this.title,
  });

  @override
  State<ProductListScreen> createState() => _ProductListScreenState();
}

class _ProductListScreenState extends State<ProductListScreen> {
  int _selectedFilterIndex = 0;
  final ScrollController _scrollController = ScrollController();

  final List<String> _filterLabels = [
    'All',
    'Price: Low-High',
    'Price: High-Low',
    'Newest',
    'Rating',
  ];

  final List<String?> _sortValues = [
    null,
    'price_asc',
    'price_desc',
    'newest',
    'rating',
  ];

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _fetchProducts();
    });
  }

  @override
  void dispose() {
    _scrollController.removeListener(_onScroll);
    _scrollController.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_scrollController.position.pixels >=
        _scrollController.position.maxScrollExtent - 200) {
      final productProvider = context.read<ProductProvider>();
      if (!productProvider.isLoading && productProvider.hasMore) {
        productProvider.loadMore();
      }
    }
  }

  Future<void> _fetchProducts() async {
    final productProvider = context.read<ProductProvider>();
    await productProvider.refresh(
      category: widget.categoryId,
      sort: _sortValues[_selectedFilterIndex],
    );
  }

  Future<void> _onRefresh() async {
    await _fetchProducts();
  }

  void _onFilterSelected(int index) {
    if (_selectedFilterIndex == index) return;
    setState(() {
      _selectedFilterIndex = index;
    });
    final productProvider = context.read<ProductProvider>();
    productProvider.refresh(
      category: widget.categoryId,
      sort: _sortValues[index],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: IconButton(
          onPressed: () => Navigator.pop(context),
          icon: const Icon(Icons.arrow_back_ios, color: AppColors.textPrimary, size: 20),
        ),
        title: Text(
          widget.title ?? 'Products',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
        centerTitle: true,
        actions: [
          IconButton(
            onPressed: () {},
            icon: const Icon(Icons.tune, color: AppColors.textPrimary, size: 22),
          ),
        ],
      ),
      body: Column(
        children: [
          // Filter Chips
          Container(
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                children: List.generate(_filterLabels.length, (index) {
                  final isSelected = _selectedFilterIndex == index;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: GestureDetector(
                      onTap: () => _onFilterSelected(index),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 200),
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: isSelected ? AppColors.gold : AppColors.surface,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(
                            color: isSelected ? AppColors.gold : AppColors.border,
                            width: 0.5,
                          ),
                        ),
                        child: Text(
                          _filterLabels[index],
                          style: GoogleFonts.inter(
                            color: isSelected
                                ? AppColors.background
                                : AppColors.textSecondary,
                            fontSize: 13,
                            fontWeight: isSelected
                                ? FontWeight.w600
                                : FontWeight.w400,
                          ),
                        ),
                      ),
                    ),
                  );
                }),
              ),
            ),
          ),

          // Product Grid
          Expanded(
            child: Consumer2<ProductProvider, WishlistProvider>(
              builder: (context, productProvider, wishlistProvider, child) {
                // Loading state with empty products
                if (productProvider.isLoading && productProvider.products.isEmpty) {
                  return Padding(
                    padding: const EdgeInsets.all(16),
                    child: ProductGrid(
                      products: const [],
                      isLoading: true,
                      wishlistIds: wishlistProvider.wishlistIds,
                    ),
                  );
                }

                // Empty state
                if (productProvider.products.isEmpty && !productProvider.isLoading) {
                  return Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          Icons.inventory_2_outlined,
                          color: AppColors.textMuted,
                          size: 64,
                        ),
                        const SizedBox(height: 16),
                        Text(
                          'No products found',
                          style: GoogleFonts.inter(
                            color: AppColors.textSecondary,
                            fontSize: 16,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Try adjusting your filters',
                          style: GoogleFonts.inter(
                            color: AppColors.textMuted,
                            fontSize: 14,
                          ),
                        ),
                      ],
                    ),
                  );
                }

                // Product list with pull-to-refresh
                return RefreshIndicator(
                  color: AppColors.gold,
                  backgroundColor: AppColors.surface,
                  onRefresh: _onRefresh,
                  child: NotificationListener<ScrollNotification>(
                    onNotification: (notification) {
                      if (notification is ScrollEndNotification &&
                          _scrollController.position.pixels >=
                              _scrollController.position.maxScrollExtent - 200) {
                        if (!productProvider.isLoading && productProvider.hasMore) {
                          productProvider.loadMore();
                        }
                      }
                      return false;
                    },
                    child: SingleChildScrollView(
                      controller: _scrollController,
                      physics: const AlwaysScrollableScrollPhysics(),
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        children: [
                          ProductGrid(
                            products: productProvider.products,
                            wishlistIds: wishlistProvider.wishlistIds,
                            onProductTap: (product) {
                              Navigator.pushNamed(
                                context,
                                AppRoutes.productDetail,
                                arguments: product.id,
                              );
                            },
                            onWishlistTap: (productId) {
                              wishlistProvider.toggleWishlist(productId);
                            },
                          ),
                          // Loading indicator for pagination
                          if (productProvider.isLoading && productProvider.products.isNotEmpty)
                            const Padding(
                              padding: EdgeInsets.symmetric(vertical: 24),
                              child: LoadingWidget(size: 30),
                            ),
                          // Bottom spacing
                          const SizedBox(height: 16),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
