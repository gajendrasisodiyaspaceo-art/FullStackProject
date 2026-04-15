import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../config/app_theme.dart';
import '../../providers/settings_provider.dart';

class LanguageScreen extends StatelessWidget {
  const LanguageScreen({super.key});

  static const List<Map<String, String>> _languages = [
    {'code': 'English', 'label': 'English'},
    {'code': 'Arabic', 'label': 'Arabic (العربية)'},
  ];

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
                _buildHeader(context, colors),
                const SizedBox(height: 24),
                _buildLanguageList(context, settingsProvider, colors),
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
            'Language',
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

  Widget _buildLanguageList(
    BuildContext context,
    SettingsProvider settingsProvider,
    _ScreenColors colors,
  ) {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: colors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: colors.border,
          width: 0.5,
        ),
      ),
      child: Column(
        children: List.generate(_languages.length, (index) {
          final lang = _languages[index];
          final isSelected = settingsProvider.language == lang['code'];

          return Column(
            children: [
              if (index > 0)
                Divider(
                  color: colors.divider,
                  height: 1,
                  thickness: 0.5,
                  indent: 52,
                ),
              InkWell(
                onTap: () {
                  settingsProvider.setLanguage(lang['code']!);
                  Navigator.pop(context);
                },
                borderRadius: BorderRadius.circular(12),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 14,
                  ),
                  child: Row(
                    children: [
                      Icon(
                        Icons.language_outlined,
                        color: colors.textSecondary,
                        size: 20,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          lang['label']!,
                          style: GoogleFonts.inter(
                            color: colors.textPrimary,
                            fontSize: 14,
                            fontWeight: isSelected
                                ? FontWeight.w600
                                : FontWeight.normal,
                          ),
                        ),
                      ),
                      _buildRadio(isSelected, colors),
                    ],
                  ),
                ),
              ),
            ],
          );
        }),
      ),
    );
  }

  Widget _buildRadio(bool isSelected, _ScreenColors colors) {
    return Container(
      width: 20,
      height: 20,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        border: Border.all(
          color: isSelected ? colors.gold : colors.textMuted,
          width: 1.5,
        ),
      ),
      child: isSelected
          ? Center(
              child: Container(
                width: 10,
                height: 10,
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

/// Abstract color set used by language screen widgets.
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
