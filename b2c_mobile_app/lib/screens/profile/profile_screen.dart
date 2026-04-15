import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/providers/auth_provider.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Profile',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      body: Consumer<AuthProvider>(
        builder: (context, authProvider, child) {
          final user = authProvider.user;

          if (user == null) {
            return const Center(
              child: CircularProgressIndicator(
                valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
              ),
            );
          }

          return SingleChildScrollView(
            child: Column(
              children: [
                const SizedBox(height: 20),

                // Profile avatar and info
                Center(
                  child: Column(
                    children: [
                      CircleAvatar(
                        radius: 50,
                        backgroundColor: AppColors.surfaceLight,
                        child: user.avatar != null
                            ? ClipOval(
                                child: CachedNetworkImage(
                                  imageUrl: user.avatar!,
                                  width: 100,
                                  height: 100,
                                  fit: BoxFit.cover,
                                  placeholder: (context, url) =>
                                      const CircularProgressIndicator(
                                    strokeWidth: 2,
                                    valueColor: AlwaysStoppedAnimation<Color>(
                                      AppColors.gold,
                                    ),
                                  ),
                                  errorWidget: (context, url, error) =>
                                      const Icon(
                                    Icons.person,
                                    color: AppColors.gold,
                                    size: 50,
                                  ),
                                ),
                              )
                            : const Icon(
                                Icons.person,
                                color: AppColors.gold,
                                size: 50,
                              ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        user.name,
                        style: GoogleFonts.playfairDisplay(
                          color: AppColors.textPrimary,
                          fontSize: 22,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        user.email,
                        style: GoogleFonts.inter(
                          color: AppColors.textSecondary,
                          fontSize: 14,
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 32),

                // Account section
                _buildSection('Account', [
                  _buildMenuItem(
                    Icons.person_outline,
                    'Edit Profile',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.editProfile);
                    },
                  ),
                  _buildMenuItem(
                    Icons.location_on_outlined,
                    'My Addresses',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.addresses);
                    },
                  ),
                  _buildMenuItem(
                    Icons.receipt_long_outlined,
                    'My Orders',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.orders);
                    },
                  ),
                  _buildMenuItem(
                    Icons.assignment_return_outlined,
                    'My Returns',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.returns);
                    },
                  ),
                ]),

                const SizedBox(height: 16),

                // Preferences section
                _buildSection('Preferences', [
                  _buildMenuItem(
                    Icons.notifications_outlined,
                    'Notifications',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.notifications);
                    },
                  ),
                  _buildMenuItem(
                    Icons.language_outlined,
                    'Language',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.language);
                    },
                  ),
                  _buildMenuItem(
                    Icons.dark_mode_outlined,
                    'Theme',
                    subtitle: 'Dark',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.theme);
                    },
                  ),
                ]),

                const SizedBox(height: 16),

                // Support section
                _buildSection('Support', [
                  _buildMenuItem(
                    Icons.help_outline,
                    'Help Center',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.helpCenter);
                    },
                  ),
                  _buildMenuItem(
                    Icons.privacy_tip_outlined,
                    'Privacy Policy',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.privacyPolicy);
                    },
                  ),
                  _buildMenuItem(
                    Icons.description_outlined,
                    'Terms of Service',
                    onTap: () {
                      Navigator.pushNamed(context, AppRoutes.termsOfService);
                    },
                  ),
                ]),

                const SizedBox(height: 24),

                // Sign Out button
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: OutlinedButton.icon(
                    icon: const Icon(
                      Icons.logout,
                      color: AppColors.error,
                    ),
                    label: Text(
                      'Sign Out',
                      style: GoogleFonts.inter(
                        color: AppColors.error,
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size(double.infinity, 52),
                      side: const BorderSide(color: AppColors.error),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    onPressed: () => _showSignOutDialog(context),
                  ),
                ),

                const SizedBox(height: 8),

                // Version
                Center(
                  child: Text(
                    'Version 1.0.0',
                    style: GoogleFonts.inter(
                      color: AppColors.textMuted,
                      fontSize: 12,
                    ),
                  ),
                ),

                const SizedBox(height: 32),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildSection(String title, List<Widget> items) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Text(
            title,
            style: GoogleFonts.playfairDisplay(
              color: AppColors.textPrimary,
              fontSize: 16,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        const SizedBox(height: 8),
        Container(
          margin: const EdgeInsets.symmetric(horizontal: 16),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            children: _buildDividedItems(items),
          ),
        ),
      ],
    );
  }

  List<Widget> _buildDividedItems(List<Widget> items) {
    final dividedItems = <Widget>[];
    for (var i = 0; i < items.length; i++) {
      dividedItems.add(items[i]);
      if (i < items.length - 1) {
        dividedItems.add(
          const Divider(
            color: AppColors.divider,
            height: 1,
            thickness: 0.5,
            indent: 64,
          ),
        );
      }
    }
    return dividedItems;
  }

  Widget _buildMenuItem(
    IconData icon,
    String title, {
    String? subtitle,
    VoidCallback? onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Row(
          children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.gold.withValues(alpha: 0.1),
              ),
              child: Center(
                child: Icon(
                  icon,
                  color: AppColors.gold,
                  size: 20,
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: GoogleFonts.inter(
                      color: AppColors.textPrimary,
                      fontSize: 14,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  if (subtitle != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      subtitle,
                      style: GoogleFonts.inter(
                        color: AppColors.textMuted,
                        fontSize: 12,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const Icon(
              Icons.chevron_right,
              color: AppColors.textMuted,
              size: 20,
            ),
          ],
        ),
      ),
    );
  }

  void _showSignOutDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (dialogContext) {
        return AlertDialog(
          backgroundColor: AppColors.surface,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          title: Text(
            'Sign Out',
            style: GoogleFonts.playfairDisplay(
              color: AppColors.textPrimary,
              fontSize: 20,
              fontWeight: FontWeight.w600,
            ),
          ),
          content: Text(
            'Are you sure you want to sign out?',
            style: GoogleFonts.inter(
              color: AppColors.textSecondary,
              fontSize: 14,
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(dialogContext),
              child: Text(
                'Cancel',
                style: GoogleFonts.inter(
                  color: AppColors.textSecondary,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
            TextButton(
              onPressed: () async {
                Navigator.pop(dialogContext);
                await context.read<AuthProvider>().logout();
                if (context.mounted) {
                  Navigator.pushNamedAndRemoveUntil(
                    context,
                    AppRoutes.login,
                    (route) => false,
                  );
                }
              },
              child: Text(
                'Sign Out',
                style: GoogleFonts.inter(
                  color: AppColors.error,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}
