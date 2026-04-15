import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../config/app_theme.dart';
import '../../providers/settings_provider.dart';

class ThemeScreen extends StatelessWidget {
  const ThemeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<SettingsProvider>(
      builder: (context, settingsProvider, _) {
        final isDark = settingsProvider.isDarkMode;
        final colors = isDark ? _DarkColors() : _LightColors();

        return Scaffold(
          backgroundColor: colors.background,
          body: SafeArea(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header
                _buildHeader(context, colors),

                const SizedBox(height: 32),

                // Theme options
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    children: [
                      _buildThemeOption(
                        icon: Icons.dark_mode,
                        title: 'Dark',
                        description: 'A sleek dark interface for a refined browsing experience',
                        mode: ThemeMode.dark,
                        currentMode: settingsProvider.themeMode,
                        colors: colors,
                        onTap: () => settingsProvider.setThemeMode(ThemeMode.dark),
                      ),
                      const SizedBox(height: 12),
                      _buildThemeOption(
                        icon: Icons.light_mode,
                        title: 'Light',
                        description: 'A clean light interface with elegant contrast',
                        mode: ThemeMode.light,
                        currentMode: settingsProvider.themeMode,
                        colors: colors,
                        onTap: () => settingsProvider.setThemeMode(ThemeMode.light),
                      ),
                      const SizedBox(height: 12),
                      _buildThemeOption(
                        icon: Icons.brightness_auto,
                        title: 'System (Auto)',
                        description: 'Automatically matches your device appearance settings',
                        mode: ThemeMode.system,
                        currentMode: settingsProvider.themeMode,
                        colors: colors,
                        onTap: () => settingsProvider.setThemeMode(ThemeMode.system),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildHeader(BuildContext context, _ScreenColors colors) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          GestureDetector(
            onTap: () => Navigator.pop(context),
            child: Icon(
              Icons.arrow_back,
              color: colors.textPrimary,
              size: 24,
            ),
          ),
          const SizedBox(width: 16),
          Text(
            'Theme',
            style: GoogleFonts.playfairDisplay(
              color: colors.textPrimary,
              fontSize: 28,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildThemeOption({
    required IconData icon,
    required String title,
    required String description,
    required ThemeMode mode,
    required ThemeMode currentMode,
    required _ScreenColors colors,
    required VoidCallback onTap,
  }) {
    final isSelected = mode == currentMode;

    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: colors.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: isSelected ? colors.gold : colors.border,
            width: isSelected ? 1.5 : 0.5,
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(
                color: isSelected
                    ? colors.gold.withOpacity(0.12)
                    : colors.background,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Icon(
                icon,
                color: isSelected ? colors.gold : colors.textSecondary,
                size: 22,
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: GoogleFonts.inter(
                      color: colors.textPrimary,
                      fontSize: 15,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    description,
                    style: GoogleFonts.inter(
                      color: colors.textMuted,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            _buildRadio(isSelected, colors),
          ],
        ),
      ),
    );
  }

  Widget _buildRadio(bool isSelected, _ScreenColors colors) {
    return Container(
      width: 22,
      height: 22,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        border: Border.all(
          color: isSelected ? colors.gold : colors.textMuted,
          width: isSelected ? 2 : 1.5,
        ),
      ),
      child: isSelected
          ? Center(
              child: Container(
                width: 12,
                height: 12,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: colors.gold,
                ),
              ),
            )
          : null,
    );
  }
}

// ---------------------------------------------------------------------------
// Color abstraction (mirrors settings_screen.dart pattern)
// ---------------------------------------------------------------------------

abstract class _ScreenColors {
  Color get background;
  Color get surface;
  Color get textPrimary;
  Color get textSecondary;
  Color get textMuted;
  Color get divider;
  Color get border;
  Color get gold;
}

class _DarkColors implements _ScreenColors {
  @override
  Color get background => AppColors.background;
  @override
  Color get surface => AppColors.surface;
  @override
  Color get textPrimary => AppColors.textPrimary;
  @override
  Color get textSecondary => AppColors.textSecondary;
  @override
  Color get textMuted => AppColors.textMuted;
  @override
  Color get divider => AppColors.divider;
  @override
  Color get border => AppColors.border;
  @override
  Color get gold => AppColors.gold;
}

class _LightColors implements _ScreenColors {
  @override
  Color get background => AppColorsLight.background;
  @override
  Color get surface => AppColorsLight.surface;
  @override
  Color get textPrimary => AppColorsLight.textPrimary;
  @override
  Color get textSecondary => AppColorsLight.textSecondary;
  @override
  Color get textMuted => AppColorsLight.textMuted;
  @override
  Color get divider => AppColorsLight.divider;
  @override
  Color get border => AppColorsLight.border;
  @override
  Color get gold => AppColorsLight.gold;
}
