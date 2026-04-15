import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../config/app_theme.dart';
import '../../config/routes.dart';
import '../../providers/settings_provider.dart';

class HelpCenterScreen extends StatefulWidget {
  const HelpCenterScreen({super.key});

  @override
  State<HelpCenterScreen> createState() => _HelpCenterScreenState();
}

class _HelpCenterScreenState extends State<HelpCenterScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';

  final List<_FaqItem> faqs = const [
    _FaqItem(
      question: 'How do I track my order?',
      answer:
          'Go to My Orders in your profile, tap on the order you want to track, and you\'ll see real-time status updates.',
    ),
    _FaqItem(
      question: 'What is your return policy?',
      answer:
          'Returns must be requested within 14 days of delivery. Items must be unused and in original packaging.',
    ),
    _FaqItem(
      question: 'How do I change my password?',
      answer:
          'Go to Settings > Change Password, or use the Forgot Password option on the login screen.',
    ),
    _FaqItem(
      question: 'How can I contact support?',
      answer:
          'You can use our in-app chat feature or email us at support@naelstore.com.',
    ),
    _FaqItem(
      question: 'What payment methods do you accept?',
      answer:
          'We accept all major credit and debit cards (Visa, Mastercard, American Express), Apple Pay, mada, and Cash on Delivery (COD) for eligible orders.',
    ),
    _FaqItem(
      question: 'How do I delete my account?',
      answer:
          'Go to Settings > scroll to the bottom > tap \'Delete Account\'. Please note that account deletion is permanent and all your data, order history, and saved addresses will be removed.',
    ),
    _FaqItem(
      question: 'Do you have a size guide?',
      answer:
          'Yes! On each product page, tap the \'Size Guide\' link below the size options. Our size guides include detailed measurements for each size in centimeters and inches.',
    ),
    _FaqItem(
      question: 'How do I apply a promo code?',
      answer:
          'During checkout, look for the \'Promo Code\' field below the order summary. Enter your code and tap \'Apply\'. The discount will be reflected in your order total immediately.',
    ),
    _FaqItem(
      question: 'What are the shipping costs?',
      answer:
          'We offer free standard shipping on orders over SAR 200. For orders below that, a flat rate of SAR 25 applies. Express shipping (1-2 days) is available for SAR 50.',
    ),
    _FaqItem(
      question: 'How long does delivery take?',
      answer:
          'Standard delivery takes 3-5 business days within major cities and 5-7 business days for other areas. Express delivery is available for 1-2 business day delivery in select cities.',
    ),
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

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
              children: [
                // Header
                _buildHeader(context, colors),

                // Scrollable content
                Expanded(
                  child: SingleChildScrollView(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 24),

                        // Search bar
                        _buildSearchBar(colors),

                        const SizedBox(height: 28),

                        // Quick actions
                        _buildQuickActions(context, colors),

                        const SizedBox(height: 32),

                        // FAQ section
                        _buildFaqSection(colors),

                        const SizedBox(height: 32),
                      ],
                    ),
                  ),
                ),

                // Bottom chat button
                _buildChatButton(context, colors),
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
            'Help Center',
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

  Widget _buildSearchBar(_ScreenColors colors) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Container(
        decoration: BoxDecoration(
          color: colors.surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: colors.border,
            width: 0.5,
          ),
        ),
        padding: const EdgeInsets.symmetric(horizontal: 16),
        child: Row(
          children: [
            Icon(
              Icons.search,
              color: colors.textMuted,
              size: 20,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: TextField(
                controller: _searchController,
                onChanged: (value) {
                  setState(() {
                    _searchQuery = value;
                  });
                },
                style: GoogleFonts.inter(
                  color: colors.textPrimary,
                  fontSize: 14,
                ),
                decoration: InputDecoration(
                  hintText: 'Search for help...',
                  hintStyle: GoogleFonts.inter(
                    color: colors.textMuted,
                    fontSize: 14,
                  ),
                  border: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 14),
                ),
              ),
            ),
            if (_searchQuery.isNotEmpty)
              GestureDetector(
                onTap: () {
                  setState(() {
                    _searchController.clear();
                    _searchQuery = '';
                  });
                },
                child: Icon(
                  Icons.close,
                  color: colors.textMuted,
                  size: 20,
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickActions(BuildContext context, _ScreenColors colors) {
    final actions = [
      _QuickAction(icon: Icons.inventory_2_outlined, label: 'Orders'),
      _QuickAction(icon: Icons.payment_outlined, label: 'Payments'),
      _QuickAction(icon: Icons.assignment_return_outlined, label: 'Returns'),
    ];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceEvenly,
        children: [
          _buildQuickActionItem(
            actions[0],
            colors,
            context,
            onTap: () {
              Navigator.pushNamed(context, AppRoutes.orders);
            },
          ),
          _buildQuickActionItem(
            actions[1],
            colors,
            context,
            onTap: () {
              showDialog(
                context: context,
                builder: (ctx) {
                  final isDark =
                      Provider.of<SettingsProvider>(ctx, listen: false)
                          .isDarkMode;
                  final dialogColors =
                      isDark ? _DarkColors() : _LightColors();
                  return AlertDialog(
                    backgroundColor: dialogColors.surface,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16),
                    ),
                    title: Text(
                      'Payment Methods',
                      style: GoogleFonts.playfairDisplay(
                        color: dialogColors.textPrimary,
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    content: Text(
                      'We accept the following payment methods:\n\n'
                      '\u2022 Visa\n'
                      '\u2022 Mastercard\n'
                      '\u2022 mada\n'
                      '\u2022 Apple Pay\n'
                      '\u2022 Cash on Delivery (COD)',
                      style: GoogleFonts.inter(
                        color: dialogColors.textSecondary,
                        fontSize: 14,
                        height: 1.5,
                      ),
                    ),
                    actions: [
                      TextButton(
                        onPressed: () => Navigator.pop(ctx),
                        child: Text(
                          'OK',
                          style: GoogleFonts.inter(
                            color: dialogColors.gold,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  );
                },
              );
            },
          ),
          _buildQuickActionItem(
            actions[2],
            colors,
            context,
            onTap: () {
              Navigator.pushNamed(context, AppRoutes.returns);
            },
          ),
        ],
      ),
    );
  }

  Widget _buildQuickActionItem(
    _QuickAction action,
    _ScreenColors colors,
    BuildContext context, {
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Column(
        children: [
          Container(
            width: 56,
            height: 56,
            decoration: BoxDecoration(
              color: colors.gold.withValues(alpha: 0.12),
              shape: BoxShape.circle,
            ),
            child: Icon(
              action.icon,
              color: colors.gold,
              size: 24,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            action.label,
            style: GoogleFonts.inter(
              color: colors.textSecondary,
              fontSize: 12,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFaqSection(_ScreenColors colors) {
    final query = _searchQuery.toLowerCase();
    final filteredFaqs = query.isEmpty
        ? faqs
        : faqs
            .where((faq) =>
                faq.question.toLowerCase().contains(query) ||
                faq.answer.toLowerCase().contains(query))
            .toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Text(
            'Frequently Asked Questions',
            style: GoogleFonts.playfairDisplay(
              color: colors.textPrimary,
              fontSize: 18,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        const SizedBox(height: 12),
        if (filteredFaqs.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 24),
            child: Center(
              child: Text(
                'No results found',
                style: GoogleFonts.inter(
                  color: colors.textMuted,
                  fontSize: 14,
                ),
              ),
            ),
          )
        else
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 16),
            decoration: BoxDecoration(
              color: colors.surface,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: colors.border,
                width: 0.5,
              ),
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Column(
                children: List.generate(filteredFaqs.length, (index) {
                  return Column(
                    children: [
                      if (index > 0)
                        Divider(
                          color: colors.divider,
                          height: 1,
                          thickness: 0.5,
                        ),
                      _buildFaqTile(filteredFaqs[index], colors),
                    ],
                  );
                }),
              ),
            ),
          ),
      ],
    );
  }

  Widget _buildFaqTile(_FaqItem faq, _ScreenColors colors) {
    return Theme(
      data: ThemeData(dividerColor: Colors.transparent),
      child: ExpansionTile(
        tilePadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 2),
        childrenPadding:
            const EdgeInsets.only(left: 16, right: 16, bottom: 16),
        iconColor: colors.gold,
        collapsedIconColor: colors.textMuted,
        title: Text(
          faq.question,
          style: GoogleFonts.inter(
            color: colors.textPrimary,
            fontSize: 14,
            fontWeight: FontWeight.w500,
          ),
        ),
        children: [
          Align(
            alignment: Alignment.centerLeft,
            child: Text(
              faq.answer,
              style: GoogleFonts.inter(
                color: colors.textSecondary,
                fontSize: 13,
                height: 1.5,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildChatButton(BuildContext context, _ScreenColors colors) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
      child: SizedBox(
        width: double.infinity,
        height: 52,
        child: ElevatedButton(
          onPressed: () {
            Navigator.pushNamed(context, AppRoutes.chatSupport);
          },
          style: ElevatedButton.styleFrom(
            backgroundColor: colors.gold,
            foregroundColor: colors.background,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            elevation: 0,
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                Icons.chat_bubble_outline,
                size: 20,
                color: colors.background,
              ),
              const SizedBox(width: 8),
              Text(
                'Chat with Support',
                style: GoogleFonts.inter(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: colors.background,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _QuickAction {
  final IconData icon;
  final String label;

  const _QuickAction({required this.icon, required this.label});
}

class _FaqItem {
  final String question;
  final String answer;

  const _FaqItem({required this.question, required this.answer});
}

/// Abstract color set used by help center screen widgets.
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
