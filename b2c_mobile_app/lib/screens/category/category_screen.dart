import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:provider/provider.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/category_icons.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/models/category_model.dart';
import 'package:b2c_mobile_app/providers/category_provider.dart';
import 'package:b2c_mobile_app/providers/settings_provider.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';

class CategoryScreen extends StatefulWidget {
  const CategoryScreen({super.key});

  @override
  State<CategoryScreen> createState() => _CategoryScreenState();
}

class _CategoryScreenState extends State<CategoryScreen> {
  String _searchQuery = '';

  @override
  Widget build(BuildContext context) {
    return Consumer2<SettingsProvider, CategoryProvider>(
      builder: (context, settingsProvider, categoryProvider, _) {
        final colors =
            settingsProvider.isDarkMode ? _DarkColors() : _LightColors();

        return SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                child: Text(
                  'Categories',
                  style: GoogleFonts.playfairDisplay(
                    color: colors.textPrimary,
                    fontSize: 28,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              const SizedBox(height: 16),
              // Search bar
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Container(
                  height: 44,
                  decoration: BoxDecoration(
                    color: colors.surface,
                    borderRadius: BorderRadius.circular(22),
                  ),
                  child: TextField(
                    onChanged: (value) {
                      setState(() {
                        _searchQuery = value.toLowerCase();
                      });
                    },
                    style: GoogleFonts.inter(
                      color: colors.textPrimary,
                      fontSize: 14,
                    ),
                    decoration: InputDecoration(
                      hintText: 'Search categories...',
                      hintStyle: GoogleFonts.inter(
                        color: colors.textMuted,
                        fontSize: 14,
                      ),
                      prefixIcon: Icon(
                        Icons.search,
                        color: colors.textMuted,
                        size: 20,
                      ),
                      border: InputBorder.none,
                      contentPadding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 12,
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              // List
              Expanded(
                child: _buildBody(context, categoryProvider, colors),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildBody(
    BuildContext context,
    CategoryProvider categoryProvider,
    _ScreenColors colors,
  ) {
    if (categoryProvider.isLoading && categoryProvider.categories.isEmpty) {
      return _buildLoadingState(colors);
    }

    if (categoryProvider.categories.isEmpty) {
      return _buildEmptyState(colors);
    }

    final filtered = _searchQuery.isEmpty
        ? categoryProvider.categories
        : categoryProvider.categories
            .where((c) => c.name.toLowerCase().contains(_searchQuery))
            .toList();

    if (filtered.isEmpty) {
      return Center(
        child: Text(
          'No categories found',
          style: GoogleFonts.inter(
            color: colors.textSecondary,
            fontSize: 14,
          ),
        ),
      );
    }

    return _buildList(context, filtered, colors);
  }

  Widget _buildLoadingState(_ScreenColors colors) {
    return ListView.separated(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      itemCount: 6,
      separatorBuilder: (_, _) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        return Container(
          height: 80,
          decoration: BoxDecoration(
            color: colors.surface,
            borderRadius: BorderRadius.circular(12),
          ),
          child: const ShimmerLoading(
            width: double.infinity,
            height: 80,
            borderRadius: 12,
          ),
        );
      },
    );
  }

  Widget _buildEmptyState(_ScreenColors colors) {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            Icons.grid_view_outlined,
            color: colors.textMuted,
            size: 64,
          ),
          const SizedBox(height: 16),
          Text(
            'No categories available',
            style: GoogleFonts.inter(
              color: colors.textSecondary,
              fontSize: 16,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildList(
    BuildContext context,
    List<CategoryModel> categories,
    _ScreenColors colors,
  ) {
    return ListView.separated(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      itemCount: categories.length,
      separatorBuilder: (_, _) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final category = categories[index];
        return _buildCategoryCard(context, category, colors);
      },
    );
  }

  Widget _buildCategoryCard(
    BuildContext context,
    CategoryModel category,
    _ScreenColors colors,
  ) {
    final hasImage = category.image != null && category.image!.isNotEmpty;
    final icon = CategoryIcons.fromName(category.name);

    return GestureDetector(
      onTap: () {
        Navigator.pushNamed(
          context,
          AppRoutes.productList,
          arguments: {
            'categoryId': category.id,
            'title': category.name,
          },
        );
      },
      child: Container(
        height: 80,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: colors.surface,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          children: [
            // Icon container — rounded square
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: colors.surfaceLight,
                borderRadius: BorderRadius.circular(12),
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: hasImage
                    ? CachedNetworkImage(
                        imageUrl: category.image!,
                        width: 48,
                        height: 48,
                        fit: BoxFit.cover,
                        placeholder: (context, url) => Icon(
                          icon,
                          color: colors.gold,
                          size: 22,
                        ),
                        errorWidget: (context, url, error) => Icon(
                          icon,
                          color: colors.gold,
                          size: 22,
                        ),
                      )
                    : Icon(
                        icon,
                        color: colors.gold,
                        size: 22,
                      ),
              ),
            ),
            const SizedBox(width: 16),
            // Name + count
            Expanded(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    category.name,
                    style: GoogleFonts.inter(
                      color: colors.textPrimary,
                      fontSize: 16,
                      fontWeight: FontWeight.w500,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 2),
                  Text(
                    category.productCount > 0
                        ? '${category.productCount} Products'
                        : 'Browse Products',
                    style: GoogleFonts.inter(
                      color: colors.textSecondary,
                      fontSize: 12,
                      fontWeight: FontWeight.normal,
                    ),
                  ),
                ],
              ),
            ),
            // Chevron
            Icon(
              Icons.chevron_right,
              color: colors.textMuted,
              size: 20,
            ),
          ],
        ),
      ),
    );
  }
}

abstract class _ScreenColors {
  Color get background;
  Color get surface;
  Color get surfaceLight;
  Color get textPrimary;
  Color get textSecondary;
  Color get textMuted;
  Color get gold;
}

class _DarkColors implements _ScreenColors {
  @override
  Color get background => AppColors.background;
  @override
  Color get surface => AppColors.surface;
  @override
  Color get surfaceLight => AppColors.surfaceLight;
  @override
  Color get textPrimary => AppColors.textPrimary;
  @override
  Color get textSecondary => AppColors.textSecondary;
  @override
  Color get textMuted => AppColors.textMuted;
  @override
  Color get gold => AppColors.gold;
}

class _LightColors implements _ScreenColors {
  @override
  Color get background => AppColorsLight.background;
  @override
  Color get surface => AppColorsLight.surface;
  @override
  Color get surfaceLight => AppColorsLight.surfaceLight;
  @override
  Color get textPrimary => AppColorsLight.textPrimary;
  @override
  Color get textSecondary => AppColorsLight.textSecondary;
  @override
  Color get textMuted => AppColorsLight.textMuted;
  @override
  Color get gold => AppColorsLight.gold;
}
