import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:provider/provider.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/category_icons.dart';
import 'package:b2c_mobile_app/models/category_model.dart';
import 'package:b2c_mobile_app/providers/settings_provider.dart';

class CategorySlider extends StatelessWidget {
  final List<CategoryModel> categories;
  final Function(CategoryModel)? onCategoryTap;

  const CategorySlider({
    super.key,
    required this.categories,
    this.onCategoryTap,
  });

  @override
  Widget build(BuildContext context) {
    return Consumer<SettingsProvider>(
      builder: (context, settingsProvider, _) {
        final colors =
            settingsProvider.isDarkMode ? _DarkColors() : _LightColors();

        return SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: MediaQuery.of(context).size.width - 32,
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: categories.map((category) {
                return GestureDetector(
                  onTap: onCategoryTap != null
                      ? () => onCategoryTap!(category)
                      : null,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 56,
                        height: 56,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: colors.surface,
                          shape: BoxShape.circle,
                        ),
                        child: category.image != null &&
                                category.image!.isNotEmpty
                            ? CachedNetworkImage(
                                imageUrl: category.image!,
                                imageBuilder: (context, imageProvider) =>
                                    Container(
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    image: DecorationImage(
                                      image: imageProvider,
                                      fit: BoxFit.cover,
                                    ),
                                  ),
                                ),
                                placeholder: (context, url) => Icon(
                                  CategoryIcons.fromName(category.name),
                                  color: colors.gold,
                                  size: 24,
                                ),
                                errorWidget: (context, url, error) => Icon(
                                  CategoryIcons.fromName(category.name),
                                  color: colors.gold,
                                  size: 24,
                                ),
                              )
                            : Icon(
                                CategoryIcons.fromName(category.name),
                                color: colors.gold,
                                size: 24,
                              ),
                      ),
                      const SizedBox(height: 8),
                      SizedBox(
                        width: 64,
                        child: Text(
                          category.name,
                          style: GoogleFonts.inter(
                            color: colors.textSecondary,
                            fontSize: 11,
                            fontWeight: FontWeight.normal,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          textAlign: TextAlign.center,
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ),
        );
      },
    );
  }
}

abstract class _ScreenColors {
  Color get surface;
  Color get gold;
  Color get textSecondary;
}

class _DarkColors implements _ScreenColors {
  @override
  Color get surface => AppColors.surface;
  @override
  Color get gold => AppColors.gold;
  @override
  Color get textSecondary => AppColors.textSecondary;
}

class _LightColors implements _ScreenColors {
  @override
  Color get surface => AppColorsLight.surface;
  @override
  Color get gold => AppColorsLight.gold;
  @override
  Color get textSecondary => AppColorsLight.textSecondary;
}
