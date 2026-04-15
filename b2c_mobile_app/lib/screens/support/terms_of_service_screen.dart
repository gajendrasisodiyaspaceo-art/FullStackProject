import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../config/app_theme.dart';
import '../../providers/settings_provider.dart';

class TermsOfServiceScreen extends StatelessWidget {
  const TermsOfServiceScreen({super.key});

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
                    padding: const EdgeInsets.fromLTRB(24, 8, 24, 32),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildSection(
                          colors: colors,
                          number: '1',
                          title: 'Acceptance of Terms',
                          body:
                              'By accessing or using NAEL STORE, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.',
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          colors: colors,
                          number: '2',
                          title: 'Orders & Payments',
                          body:
                              'All orders are subject to availability and confirmation. Prices are displayed in SAR and include applicable taxes. We accept Cash on Delivery and major credit/debit cards. Full payment must be received before order dispatch.',
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          colors: colors,
                          number: '3',
                          title: 'Returns & Refunds',
                          body:
                              'Items may be returned within 14 days of delivery for a full refund. Products must be in original condition with tags attached. Return shipping costs may apply unless the item is defective or incorrect.',
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          colors: colors,
                          number: '4',
                          title: 'Limitation of Liability',
                          body:
                              'NAEL STORE shall not be liable for any indirect, incidental, or consequential damages arising from the use of our services. Our maximum liability is limited to the purchase price of the products involved.',
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          colors: colors,
                          number: '5',
                          title: 'User Accounts',
                          body:
                              'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must notify us immediately of any unauthorized access or use. We reserve the right to suspend or terminate accounts that violate these terms or engage in fraudulent activity.',
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          colors: colors,
                          number: '6',
                          title: 'Intellectual Property',
                          body:
                              'All content on the NAEL STORE platform, including logos, designs, text, images, and software, is the intellectual property of NAEL STORE or its licensors. You may not reproduce, distribute, modify, or create derivative works from any content without our prior written consent.',
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          colors: colors,
                          number: '7',
                          title: 'Governing Law',
                          body:
                              'These Terms of Service shall be governed by and construed in accordance with the laws of the Kingdom of Saudi Arabia. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the courts in Riyadh, Saudi Arabia.',
                        ),
                        const SizedBox(height: 24),
                        _buildSection(
                          colors: colors,
                          number: '8',
                          title: 'Contact Information',
                          body:
                              'For any questions regarding these Terms of Service, please contact us at legal@naelstore.com or write to NAEL STORE, P.O. Box 12345, Riyadh, Saudi Arabia. We may update these terms from time to time, and will notify you of any material changes via email or in-app notification.',
                        ),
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
      padding: const EdgeInsets.fromLTRB(8, 16, 24, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              IconButton(
                icon: Icon(Icons.arrow_back, color: colors.textPrimary),
                onPressed: () => Navigator.pop(context),
              ),
              const SizedBox(width: 8),
              Text(
                'Terms of Service',
                style: GoogleFonts.playfairDisplay(
                  color: colors.textPrimary,
                  fontSize: 28,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          Padding(
            padding: const EdgeInsets.only(left: 56),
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
    required _ScreenColors colors,
    required String number,
    required String title,
    required String body,
  }) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: colors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: colors.border, width: 0.5),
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
          const SizedBox(height: 12),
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
// Color abstraction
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
