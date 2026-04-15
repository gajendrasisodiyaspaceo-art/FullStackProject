import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

import '../../config/app_theme.dart';
import '../../config/routes.dart';
import '../../models/notification_model.dart';
import '../../providers/notification_provider.dart';

/// Notifications screen for the NAEL STORE luxury e-commerce app.
///
/// Displays a list of notifications grouped by day (Today, Yesterday, Earlier),
/// each with an icon, title, subtitle, timestamp, and unread indicator.
/// Uses the app-level [NotificationProvider] registered in `app.dart`.
class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<NotificationProvider>().getNotifications();
    });
  }

  Future<void> _onRefresh() async {
    await context.read<NotificationProvider>().getNotifications();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            // ---- Header ----
            _buildHeader(context),

            // ---- Notification list ----
            Expanded(
              child: Consumer<NotificationProvider>(
                builder: (context, provider, _) {
                  if (provider.isLoading && provider.notifications.isEmpty) {
                    return const Center(
                      child: CircularProgressIndicator(
                        strokeWidth: 3,
                        valueColor:
                            AlwaysStoppedAnimation<Color>(AppColors.gold),
                      ),
                    );
                  }

                  if (provider.error != null && provider.notifications.isEmpty) {
                    return _buildErrorState(provider);
                  }

                  if (provider.notifications.isEmpty) {
                    return _buildEmptyState();
                  }

                  final groupedItems =
                      _buildGroupedList(provider.notifications);

                  return RefreshIndicator(
                    onRefresh: _onRefresh,
                    color: AppColors.gold,
                    backgroundColor: AppColors.surface,
                    child: ListView.builder(
                      padding: const EdgeInsets.only(bottom: 24),
                      itemCount: groupedItems.length,
                      itemBuilder: (context, index) => groupedItems[index],
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // Header
  // ---------------------------------------------------------------------------

  Widget _buildHeader(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Text(
            'Notifications',
            style: GoogleFonts.playfairDisplay(
              color: AppColors.textPrimary,
              fontSize: 28,
              fontWeight: FontWeight.w600,
            ),
          ),
          GestureDetector(
            onTap: () {
              context.read<NotificationProvider>().markAllAsRead();
            },
            child: Text(
              'Mark all read',
              style: GoogleFonts.inter(
                color: AppColors.gold,
                fontSize: 13,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            Icons.notifications_none_outlined,
            size: 64,
            color: AppColors.textMuted.withValues(alpha: 0.5),
          ),
          const SizedBox(height: 16),
          Text(
            'No notifications yet',
            style: GoogleFonts.inter(
              color: AppColors.textSecondary,
              fontSize: 16,
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'We\'ll notify you when something arrives',
            style: GoogleFonts.inter(
              color: AppColors.textMuted,
              fontSize: 13,
            ),
          ),
        ],
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // Error state
  // ---------------------------------------------------------------------------

  Widget _buildErrorState(NotificationProvider provider) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.error_outline,
              size: 48,
              color: AppColors.error.withValues(alpha: 0.7),
            ),
            const SizedBox(height: 16),
            Text(
              provider.error ?? 'Something went wrong',
              style: GoogleFonts.inter(
                color: AppColors.textSecondary,
                fontSize: 14,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 20),
            GestureDetector(
              onTap: () {
                provider.clearError();
                provider.getNotifications();
              },
              child: Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                decoration: BoxDecoration(
                  border: Border.all(color: AppColors.gold, width: 1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  'Retry',
                  style: GoogleFonts.inter(
                    color: AppColors.gold,
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // Grouped list builder
  // ---------------------------------------------------------------------------

  List<Widget> _buildGroupedList(List<NotificationModel> notifications) {
    final List<Widget> items = [];
    String? currentGroup;

    for (final notification in notifications) {
      final group = _getDateGroup(notification.createdAt);

      // Insert a section header when the group label changes.
      if (group != currentGroup) {
        currentGroup = group;

        // Add a divider between groups (but not before the very first group).
        if (items.isNotEmpty) {
          items.add(
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 20),
              child: Divider(color: AppColors.divider, height: 1),
            ),
          );
          items.add(const SizedBox(height: 8));
        }

        items.add(_buildSectionHeader(currentGroup));
      }

      items.add(
        _NotificationTile(
          notification: notification,
          onTap: () => _onNotificationTap(notification),
        ),
      );
    }

    return items;
  }

  String _getDateGroup(DateTime date) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = today.subtract(const Duration(days: 1));
    final notifDate = DateTime(date.year, date.month, date.day);

    if (notifDate == today) return 'Today';
    if (notifDate == yesterday) return 'Yesterday';
    return 'Earlier';
  }

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 4),
      child: Text(
        title,
        style: GoogleFonts.inter(
          color: AppColors.textMuted,
          fontSize: 13,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.4,
        ),
      ),
    );
  }

  // ---------------------------------------------------------------------------
  // Notification tap handler
  // ---------------------------------------------------------------------------

  void _onNotificationTap(NotificationModel notification) {
    // Mark as read
    if (!notification.isRead) {
      context.read<NotificationProvider>().markAsRead(notification.id);
    }

    // Navigate based on notification type
    switch (notification.type) {
      case 'return_created':
      case 'return_updated':
        final returnNumber = notification.data['returnNumber'];
        if (returnNumber != null) {
          Navigator.pushNamed(
            context,
            AppRoutes.returnDetail,
            arguments: returnNumber,
          );
        }
        break;
      case 'review_approved':
      case 'review_rejected':
        final productId = notification.data['productId'];
        if (productId != null) {
          Navigator.pushNamed(
            context,
            AppRoutes.productDetail,
            arguments: productId,
          );
        }
        break;
      case 'welcome':
        Navigator.pushNamed(context, AppRoutes.home);
        break;
      default:
        // All order/payment types → navigate to order detail
        if (notification.relatedOrder != null &&
            notification.relatedOrder!.isNotEmpty) {
          Navigator.pushNamed(
            context,
            AppRoutes.orderDetail,
            arguments: notification.relatedOrder,
          );
        }
        break;
    }
  }
}

// =============================================================================
// Individual notification tile
// =============================================================================

class _NotificationTile extends StatelessWidget {
  final NotificationModel notification;
  final VoidCallback onTap;

  const _NotificationTile({
    required this.notification,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        color: notification.isRead ? AppColors.background : AppColors.surface,
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // -- Leading icon circle --
            _buildIconCircle(),
            const SizedBox(width: 14),

            // -- Text content --
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Title row (title + unread dot)
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          notification.title,
                          style: GoogleFonts.inter(
                            color: AppColors.textPrimary,
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                      if (!notification.isRead) _buildUnreadDot(),
                    ],
                  ),
                  const SizedBox(height: 4),

                  // Subtitle (body)
                  Text(
                    notification.body,
                    style: GoogleFonts.inter(
                      color: AppColors.textSecondary,
                      fontSize: 12,
                      fontWeight: FontWeight.w400,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 6),

                  // Timestamp
                  Text(
                    _formatTimestamp(notification.createdAt),
                    style: GoogleFonts.inter(
                      color: AppColors.textMuted,
                      fontSize: 11,
                      fontWeight: FontWeight.w400,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  /// 40x40 circle with a semi-transparent gold background and a centered icon.
  Widget _buildIconCircle() {
    final Color iconColor = _iconColor;
    return Container(
      width: 40,
      height: 40,
      decoration: BoxDecoration(
        color: iconColor.withValues(alpha: 0.15),
        shape: BoxShape.circle,
      ),
      child: Icon(
        notification.icon,
        color: iconColor,
        size: 20,
      ),
    );
  }

  Color get _iconColor {
    switch (notification.type) {
      case 'order_delivered':
      case 'review_approved':
        return AppColors.success;
      case 'order_cancelled':
      case 'payment_failed':
      case 'review_rejected':
        return AppColors.error;
      case 'return_created':
      case 'return_updated':
      case 'refund_processed':
        return AppColors.textSecondary;
      default:
        return AppColors.gold;
    }
  }

  /// Small gold dot indicating an unread notification.
  Widget _buildUnreadDot() {
    return Container(
      width: 8,
      height: 8,
      margin: const EdgeInsets.only(left: 8),
      decoration: const BoxDecoration(
        color: AppColors.gold,
        shape: BoxShape.circle,
      ),
    );
  }

  /// Formats the createdAt timestamp into a human-readable relative string.
  String _formatTimestamp(DateTime dateTime) {
    final now = DateTime.now();
    final diff = now.difference(dateTime);

    if (diff.inMinutes < 1) return 'Just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes} min ago';
    if (diff.inHours < 24) {
      final hours = diff.inHours;
      return '$hours ${hours == 1 ? 'hour' : 'hours'} ago';
    }
    if (diff.inDays == 1) return 'Yesterday';
    if (diff.inDays < 7) return '${diff.inDays} days ago';

    // Fallback to date string
    return '${dateTime.day}/${dateTime.month}/${dateTime.year}';
  }
}
