import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../config/app_theme.dart';
import '../../providers/settings_provider.dart';

class PrivacyPolicyScreen extends StatelessWidget {
  const PrivacyPolicyScreen({super.key});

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

                // Scrollable body
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 16,
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildSection(
                          number: '1',
                          title: 'Information We Collect',
                          body:
                              'We collect information you provide directly to us, such as when you create an account, make a purchase, or contact support. This includes your name, email address, shipping address, payment information, and order history.',
                          colors: colors,
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          number: '2',
                          title: 'How We Use Your Information',
                          body:
                              'We use the information to process transactions, send order confirmations and shipping notifications, respond to customer service requests, personalize your shopping experience, and improve our services.',
                          colors: colors,
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          number: '3',
                          title: 'Data Security',
                          body:
                              'We implement industry-standard security measures to protect your personal data. All payment transactions are encrypted using SSL technology. We never store your full credit card details on our servers.',
                          colors: colors,
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          number: '4',
                          title: 'Your Rights',
                          body:
                              'You have the right to access, correct, or delete your personal information at any time. You may also opt out of marketing communications by updating your notification preferences in the Settings page.',
                          colors: colors,
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          number: '5',
                          title: 'Cookies & Tracking',
                          body:
                              'We use cookies and similar tracking technologies to enhance your browsing experience, analyze site traffic, and personalize content. You can manage your cookie preferences through your device settings. Essential cookies are required for the app to function properly and cannot be disabled.',
                          colors: colors,
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          number: '6',
                          title: 'Third-Party Services',
                          body:
                              'We may share your information with trusted third-party service providers who assist us in operating our platform, processing payments, delivering orders, and analyzing usage patterns. These partners are contractually obligated to protect your data and use it only for the purposes we specify.',
                          colors: colors,
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          number: '7',
                          title: 'Children\'s Privacy',
                          body:
                              'Our services are not directed to individuals under the age of 13. We do not knowingly collect personal information from children. If you become aware that a child has provided us with personal data, please contact us immediately so we can take appropriate steps to remove that information.',
                          colors: colors,
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          number: '8',
                          title: 'Contact Us',
                          body:
                              'If you have any questions or concerns about our privacy practices, please contact our Data Protection Officer at privacy@naelstore.com or write to us at NAEL STORE, P.O. Box 12345, Riyadh, Saudi Arabia. We will respond to your inquiry within 30 business days.',
                          colors: colors,
                        ),
                        const SizedBox(height: 32),
                      ],
                    ),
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
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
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
                'Privacy Policy',
                style: GoogleFonts.playfairDisplay(
                  color: colors.textPrimary,
                  fontSize: 28,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Padding(
            padding: const EdgeInsets.only(left: 40),
            child: Text(
              'Last updated: February 15, 2026',
              style: GoogleFonts.inter(
                color: colors.textMuted,
                fontSize: 13,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSection({
    required String number,
    required String title,
    required String body,
    required _ScreenColors colors,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: colors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: colors.border,
          width: 0.5,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '$number. $title',
            style: GoogleFonts.playfairDisplay(
              color: colors.gold,
              fontSize: 18,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 10),
          Text(
            body,
            style: GoogleFonts.inter(
              color: colors.textSecondary,
              fontSize: 14,
              height: 1.6,
            ),
          ),
        ],
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// Theme-aware color abstraction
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
