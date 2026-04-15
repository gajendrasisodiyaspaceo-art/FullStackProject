import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../config/app_theme.dart';
import '../../config/routes.dart';
import '../../providers/settings_provider.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Consumer<SettingsProvider>(
      builder: (context, settingsProvider, _) {
        final isDark = settingsProvider.isDarkMode;
        final colors = isDark ? _DarkColors() : _LightColors();

        return Scaffold(
          backgroundColor: colors.background,
          body: SafeArea(
            child: SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Header
                  _buildHeader(context, colors),

                  const SizedBox(height: 24),

                  // ACCOUNT section
                  _buildSectionLabel('ACCOUNT', colors),
                  const SizedBox(height: 8),
                  _buildSectionCard(colors, [
                    _buildNavigationRow(
                      icon: Icons.person_outline,
                      label: 'Edit Profile',
                      colors: colors,
                      onTap: () {
                        Navigator.pushNamed(context, AppRoutes.editProfile);
                      },
                    ),
                    _buildDivider(colors),
                    _buildNavigationRow(
                      icon: Icons.lock_outline,
                      label: 'Change Password',
                      colors: colors,
                      onTap: () {
                        Navigator.pushNamed(context, AppRoutes.forgotPassword);
                      },
                    ),
                    _buildDivider(colors),
                    _buildNavigationRow(
                      icon: Icons.location_on_outlined,
                      label: 'Manage Addresses',
                      colors: colors,
                      onTap: () {
                        Navigator.pushNamed(context, AppRoutes.addresses);
                      },
                    ),
                    _buildDivider(colors),
                    _buildNavigationRow(
                      icon: Icons.credit_card_outlined,
                      label: 'Saved Cards',
                      colors: colors,
                      onTap: () {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Coming soon')),
                        );
                      },
                    ),
                  ]),

                  const SizedBox(height: 24),

                  // NOTIFICATIONS section
                  _buildSectionLabel('NOTIFICATIONS', colors),
                  const SizedBox(height: 8),
                  _buildSectionCard(colors, [
                    _buildToggleRow(
                      icon: Icons.notifications_outlined,
                      label: 'Push Notifications',
                      value: settingsProvider.pushNotifications,
                      colors: colors,
                      onChanged: (value) {
                        settingsProvider.setPushNotifications(value);
                      },
                    ),
                    _buildDivider(colors),
                    _buildToggleRow(
                      icon: Icons.mail_outline,
                      label: 'Email Notifications',
                      value: settingsProvider.emailNotifications,
                      colors: colors,
                      onChanged: (value) {
                        settingsProvider.setEmailNotifications(value);
                      },
                    ),
                    _buildDivider(colors),
                    _buildToggleRow(
                      icon: Icons.inventory_2_outlined,
                      label: 'Order Updates',
                      value: settingsProvider.orderUpdates,
                      colors: colors,
                      onChanged: (value) {
                        settingsProvider.setOrderUpdates(value);
                      },
                    ),
                  ]),

                  const SizedBox(height: 24),

                  // PREFERENCES section
                  _buildSectionLabel('PREFERENCES', colors),
                  const SizedBox(height: 8),
                  _buildSectionCard(colors, [
                    _buildNavigationRow(
                      icon: Icons.language_outlined,
                      label: 'Language',
                      trailing: settingsProvider.language,
                      colors: colors,
                      onTap: () {
                        _showLanguageDialog(context, settingsProvider);
                      },
                    ),
                    _buildDivider(colors),
                    _buildNavigationRow(
                      icon: Icons.attach_money_outlined,
                      label: 'Currency',
                      trailing: settingsProvider.currency,
                      colors: colors,
                      onTap: () {
                        _showCurrencyDialog(context, settingsProvider);
                      },
                    ),
                    _buildDivider(colors),
                    _buildToggleRow(
                      icon: Icons.dark_mode_outlined,
                      label: 'Dark Mode',
                      value: settingsProvider.isDarkMode,
                      colors: colors,
                      onChanged: (value) {
                        settingsProvider.toggleDarkMode(value);
                      },
                    ),
                  ]),

                  const SizedBox(height: 24),

                  // SUPPORT section
                  _buildSectionLabel('SUPPORT', colors),
                  const SizedBox(height: 8),
                  _buildSectionCard(colors, [
                    _buildNavigationRow(
                      icon: Icons.help_outline,
                      label: 'Help Center',
                      colors: colors,
                      onTap: () {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Coming soon')),
                        );
                      },
                    ),
                    _buildDivider(colors),
                    _buildNavigationRow(
                      icon: Icons.chat_bubble_outline,
                      label: 'Chat with Us',
                      colors: colors,
                      onTap: () {
                        Navigator.pushNamed(context, AppRoutes.chatSupport);
                      },
                    ),
                    _buildDivider(colors),
                    _buildNavigationRow(
                      icon: Icons.info_outline,
                      label: 'About',
                      colors: colors,
                      onTap: () {
                        showAboutDialog(
                          context: context,
                          applicationName: 'NAEL STORE',
                          applicationVersion: '1.0.0',
                        );
                      },
                    ),
                  ]),

                  const SizedBox(height: 32),

                  // Version
                  Center(
                    child: Text(
                      'Version 1.0.0',
                      style: GoogleFonts.inter(
                        color: colors.textMuted,
                        fontSize: 12,
                      ),
                    ),
                  ),

                  const SizedBox(height: 32),
                ],
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _buildHeader(BuildContext context, _SettingsColors colors) {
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
            'Settings',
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

  Widget _buildSectionLabel(String label, _SettingsColors colors) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Text(
        label,
        style: GoogleFonts.inter(
          color: colors.textMuted,
          fontSize: 11,
          fontWeight: FontWeight.w600,
          letterSpacing: 1,
        ),
      ),
    );
  }

  Widget _buildSectionCard(_SettingsColors colors, List<Widget> children) {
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
      child: Column(children: children),
    );
  }

  Widget _buildDivider(_SettingsColors colors) {
    return Divider(
      color: colors.divider,
      height: 1,
      thickness: 0.5,
      indent: 52,
    );
  }

  Widget _buildNavigationRow({
    required IconData icon,
    required String label,
    required _SettingsColors colors,
    String? trailing,
    VoidCallback? onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Row(
          children: [
            Icon(
              icon,
              color: colors.textSecondary,
              size: 20,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                label,
                style: GoogleFonts.inter(
                  color: colors.textPrimary,
                  fontSize: 14,
                ),
              ),
            ),
            if (trailing != null) ...[
              Text(
                trailing,
                style: GoogleFonts.inter(
                  color: colors.textSecondary,
                  fontSize: 14,
                ),
              ),
              const SizedBox(width: 4),
            ],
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

  Widget _buildToggleRow({
    required IconData icon,
    required String label,
    required bool value,
    required _SettingsColors colors,
    required ValueChanged<bool> onChanged,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Row(
        children: [
          Icon(
            icon,
            color: colors.textSecondary,
            size: 20,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              label,
              style: GoogleFonts.inter(
                color: colors.textPrimary,
                fontSize: 14,
              ),
            ),
          ),
          Switch.adaptive(
            value: value,
            onChanged: onChanged,
            activeTrackColor: colors.gold,
            activeThumbColor: colors.background,
          ),
        ],
      ),
    );
  }

  void _showLanguageDialog(BuildContext context, SettingsProvider provider) {
    showDialog(
      context: context,
      builder: (context) {
        return SimpleDialog(
          title: Text(
            'Select Language',
            style: GoogleFonts.playfairDisplay(fontWeight: FontWeight.w600),
          ),
          children: ['English', 'Arabic'].map((lang) {
            return SimpleDialogOption(
              onPressed: () {
                provider.setLanguage(lang);
                Navigator.pop(context);
              },
              child: Text(
                lang,
                style: GoogleFonts.inter(
                  fontSize: 14,
                  fontWeight: provider.language == lang
                      ? FontWeight.w600
                      : FontWeight.normal,
                ),
              ),
            );
          }).toList(),
        );
      },
    );
  }

  void _showCurrencyDialog(BuildContext context, SettingsProvider provider) {
    showDialog(
      context: context,
      builder: (context) {
        return SimpleDialog(
          title: Text(
            'Select Currency',
            style: GoogleFonts.playfairDisplay(fontWeight: FontWeight.w600),
          ),
          children: ['SAR', 'USD', 'EUR'].map((curr) {
            return SimpleDialogOption(
              onPressed: () {
                provider.setCurrency(curr);
                Navigator.pop(context);
              },
              child: Text(
                curr,
                style: GoogleFonts.inter(
                  fontSize: 14,
                  fontWeight: provider.currency == curr
                      ? FontWeight.w600
                      : FontWeight.normal,
                ),
              ),
            );
          }).toList(),
        );
      },
    );
  }
}

/// Abstract color set used by settings screen widgets.
abstract class _SettingsColors {
  Color get background;
  Color get surface;
  Color get textPrimary;
  Color get textSecondary;
  Color get textMuted;
  Color get divider;
  Color get border;
  Color get gold;
}

class _DarkColors implements _SettingsColors {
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

class _LightColors implements _SettingsColors {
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
