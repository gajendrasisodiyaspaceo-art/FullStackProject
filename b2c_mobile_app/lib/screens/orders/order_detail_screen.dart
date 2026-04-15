import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:intl/intl.dart';

import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/models/order_model.dart';
import 'package:b2c_mobile_app/providers/order_provider.dart';
import 'package:b2c_mobile_app/widgets/common/gold_divider.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';

class OrderDetailScreen extends StatefulWidget {
  final String orderId;

  const OrderDetailScreen({
    super.key,
    required this.orderId,
  });

  @override
  State<OrderDetailScreen> createState() => _OrderDetailScreenState();
}

class _OrderDetailScreenState extends State<OrderDetailScreen> {
  static final NumberFormat _currencyFormat =
      NumberFormat.currency(symbol: '\$');
  static final DateFormat _dateFormat = DateFormat('MMM dd, yyyy \'at\' hh:mm a');

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<OrderProvider>().getOrderDetail(widget.orderId);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Order Details',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      body: Consumer<OrderProvider>(
        builder: (context, orderProvider, child) {
          if (orderProvider.isLoading) {
            return const LoadingWidget(message: 'Loading order details...');
          }

          final order = orderProvider.selectedOrder;

          if (order == null) {
            return Center(
              child: Text(
                'Order not found',
                style: GoogleFonts.inter(
                  color: AppColors.textSecondary,
                  fontSize: 16,
                ),
              ),
            );
          }

          return _buildOrderDetail(order);
        },
      ),
    );
  }

  Widget _buildOrderDetail(OrderModel order) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildOrderHeader(order),
          const SizedBox(height: 16),
          _buildOrderProgress(order),
          const SizedBox(height: 16),
          _buildItemsSection(order),
          const SizedBox(height: 16),
          if (order.shippingAddress != null) ...[
            _buildShippingAddressSection(order),
            const SizedBox(height: 16),
          ],
          _buildPaymentSummary(order),
          const SizedBox(height: 24),
          if (order.isCancellable) _buildCancelButton(order),
          if (order.isReturnable) ...[
            const SizedBox(height: 12),
            _buildReturnButton(order),
          ],
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildOrderHeader(OrderModel order) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Order #${order.orderNumber}',
                  style: GoogleFonts.inter(
                    color: AppColors.textPrimary,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              _buildStatusChip(order.status),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            'Placed on ${_dateFormat.format(order.createdAt)}',
            style: GoogleFonts.inter(
              color: AppColors.textMuted,
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOrderProgress(OrderModel order) {
    final steps = [
      _ProgressStep(
        label: 'Ordered',
        icon: Icons.receipt_outlined,
        isCompleted: true, // Always completed if order exists
      ),
      _ProgressStep(
        label: 'Confirmed',
        icon: Icons.check_circle_outline,
        isCompleted: _isStepCompleted(order.status, OrderStatus.confirmed),
      ),
      _ProgressStep(
        label: 'Shipped',
        icon: Icons.local_shipping_outlined,
        isCompleted: _isStepCompleted(order.status, OrderStatus.shipped),
      ),
      _ProgressStep(
        label: 'Delivered',
        icon: Icons.inventory_2_outlined,
        isCompleted: _isStepCompleted(order.status, OrderStatus.delivered),
      ),
    ];

    // If cancelled or returned, show a different state
    final isCancelledOrReturned = order.status == OrderStatus.cancelled ||
        order.status == OrderStatus.returned;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Order Progress',
            style: GoogleFonts.inter(
              color: AppColors.textPrimary,
              fontSize: 14,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 16),
          if (isCancelledOrReturned)
            Center(
              child: Column(
                children: [
                  Icon(
                    order.status == OrderStatus.cancelled
                        ? Icons.cancel_outlined
                        : Icons.assignment_return_outlined,
                    color: AppColors.error,
                    size: 40,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    order.status == OrderStatus.cancelled
                        ? 'Order Cancelled'
                        : 'Order Returned',
                    style: GoogleFonts.inter(
                      color: AppColors.error,
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ),
            )
          else
            Row(
              children: List.generate(steps.length * 2 - 1, (index) {
                if (index.isEven) {
                  final step = steps[index ~/ 2];
                  return _buildStepCircle(step);
                } else {
                  final prevStep = steps[(index - 1) ~/ 2];
                  final nextStep = steps[(index + 1) ~/ 2];
                  final isActive = prevStep.isCompleted && nextStep.isCompleted;
                  return Expanded(
                    child: Container(
                      height: 2,
                      color: isActive
                          ? AppColors.gold
                          : AppColors.border,
                    ),
                  );
                }
              }),
            ),
          if (!isCancelledOrReturned) ...[
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: steps
                  .map(
                    (step) => SizedBox(
                      width: 60,
                      child: Text(
                        step.label,
                        textAlign: TextAlign.center,
                        style: GoogleFonts.inter(
                          color: step.isCompleted
                              ? AppColors.gold
                              : AppColors.textMuted,
                          fontSize: 10,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                  )
                  .toList(),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildStepCircle(_ProgressStep step) {
    return Container(
      width: 28,
      height: 28,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: step.isCompleted ? AppColors.gold : Colors.transparent,
        border: Border.all(
          color: step.isCompleted ? AppColors.gold : AppColors.border,
          width: 2,
        ),
      ),
      child: step.isCompleted
          ? const Icon(
              Icons.check,
              color: AppColors.background,
              size: 16,
            )
          : null,
    );
  }

  bool _isStepCompleted(OrderStatus currentStatus, OrderStatus targetStatus) {
    const statusOrder = [
      OrderStatus.pending,
      OrderStatus.confirmed,
      OrderStatus.processing,
      OrderStatus.shipped,
      OrderStatus.delivered,
    ];

    final currentIndex = statusOrder.indexOf(currentStatus);
    final targetIndex = statusOrder.indexOf(targetStatus);

    if (currentIndex == -1) return false; // cancelled or returned
    return currentIndex >= targetIndex;
  }

  Widget _buildItemsSection(OrderModel order) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Text(
            'Items',
            style: GoogleFonts.inter(
              color: AppColors.textPrimary,
              fontSize: 14,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        Container(
          width: double.infinity,
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            children: List.generate(order.items.length, (index) {
              final item = order.items[index];
              return Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8),
                          child: item.productImage != null
                              ? CachedNetworkImage(
                                  imageUrl: item.productImage!,
                                  width: 50,
                                  height: 50,
                                  fit: BoxFit.cover,
                                  placeholder: (context, url) => Container(
                                    width: 50,
                                    height: 50,
                                    color: AppColors.surfaceLight,
                                    child: const Icon(
                                      Icons.image_outlined,
                                      color: AppColors.textMuted,
                                      size: 20,
                                    ),
                                  ),
                                  errorWidget: (context, url, error) =>
                                      Container(
                                    width: 50,
                                    height: 50,
                                    color: AppColors.surfaceLight,
                                    child: const Icon(
                                      Icons.broken_image_outlined,
                                      color: AppColors.textMuted,
                                      size: 20,
                                    ),
                                  ),
                                )
                              : Container(
                                  width: 50,
                                  height: 50,
                                  color: AppColors.surfaceLight,
                                  child: const Icon(
                                    Icons.image_outlined,
                                    color: AppColors.textMuted,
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
                                item.productName,
                                style: GoogleFonts.inter(
                                  color: AppColors.textPrimary,
                                  fontSize: 14,
                                ),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Qty: ${item.quantity}',
                                style: GoogleFonts.inter(
                                  color: AppColors.textMuted,
                                  fontSize: 12,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          _currencyFormat.format(item.total),
                          style: GoogleFonts.inter(
                            color: AppColors.gold,
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (index < order.items.length - 1)
                    const Divider(
                      color: AppColors.divider,
                      height: 1,
                      indent: 12,
                      endIndent: 12,
                    ),
                ],
              );
            }),
          ),
        ),
      ],
    );
  }

  Widget _buildShippingAddressSection(OrderModel order) {
    final address = order.shippingAddress!;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Text(
            'Shipping Address',
            style: GoogleFonts.inter(
              color: AppColors.textPrimary,
              fontSize: 14,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                address.fullName,
                style: GoogleFonts.inter(
                  color: AppColors.textPrimary,
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                address.phone,
                style: GoogleFonts.inter(
                  color: AppColors.textSecondary,
                  fontSize: 13,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                address.fullAddress,
                style: GoogleFonts.inter(
                  color: AppColors.textSecondary,
                  fontSize: 13,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildPaymentSummary(OrderModel order) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Text(
            'Payment Summary',
            style: GoogleFonts.inter(
              color: AppColors.textPrimary,
              fontSize: 14,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            children: [
              _buildPriceRow('Subtotal', order.subtotal),
              if (order.discount > 0) ...[
                const SizedBox(height: 4),
                _buildPriceRow(
                  'Discount',
                  -order.discount,
                  color: AppColors.success,
                ),
              ],
              const SizedBox(height: 4),
              _buildPriceRow('Tax', order.tax),
              const SizedBox(height: 4),
              _buildPriceRow('Shipping', order.shipping),
              const SizedBox(height: 8),
              const GoldDivider(),
              const SizedBox(height: 8),
              _buildPriceRow(
                'Total',
                order.total,
                isBold: true,
                isGold: true,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildPriceRow(
    String label,
    double amount, {
    bool isBold = false,
    bool isGold = false,
    Color? color,
  }) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: GoogleFonts.inter(
            color: isBold ? AppColors.textPrimary : AppColors.textSecondary,
            fontSize: isBold ? 16 : 14,
            fontWeight: isBold ? FontWeight.w600 : FontWeight.w400,
          ),
        ),
        Text(
          _currencyFormat.format(amount),
          style: GoogleFonts.inter(
            color: color ??
                (isGold
                    ? AppColors.gold
                    : isBold
                        ? AppColors.textPrimary
                        : AppColors.textSecondary),
            fontSize: isBold ? 16 : 14,
            fontWeight: isBold ? FontWeight.w600 : FontWeight.w400,
          ),
        ),
      ],
    );
  }

  Widget _buildCancelButton(OrderModel order) {
    return SizedBox(
      width: double.infinity,
      height: 52,
      child: OutlinedButton(
        onPressed: () => _showCancelConfirmDialog(order),
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.error,
          side: const BorderSide(color: AppColors.error, width: 1.5),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
        child: Text(
          'Cancel Order',
          style: GoogleFonts.inter(
            color: AppColors.error,
            fontSize: 16,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }

  Widget _buildReturnButton(OrderModel order) {
    return SizedBox(
      width: double.infinity,
      height: 52,
      child: ElevatedButton.icon(
        onPressed: () async {
          final result = await Navigator.pushNamed(
            context,
            AppRoutes.createReturn,
            arguments: {
              'orderId': order.id,
              'items': order.items,
            },
          );
          if (result == true && mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(
                  'Return request submitted successfully.',
                  style: GoogleFonts.inter(
                    color: AppColors.textPrimary,
                    fontSize: 14,
                  ),
                ),
                backgroundColor: AppColors.success,
                behavior: SnackBarBehavior.floating,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
              ),
            );
          }
        },
        icon: const Icon(Icons.assignment_return_outlined),
        label: Text(
          'Request Return',
          style: GoogleFonts.inter(
            fontSize: 16,
            fontWeight: FontWeight.w600,
          ),
        ),
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.gold,
          foregroundColor: AppColors.background,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
        ),
      ),
    );
  }

  void _showCancelConfirmDialog(OrderModel order) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
        ),
        title: Text(
          'Cancel Order',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 18,
            fontWeight: FontWeight.w600,
          ),
        ),
        content: Text(
          'Are you sure you want to cancel order #${order.orderNumber}? This action cannot be undone.',
          style: GoogleFonts.inter(
            color: AppColors.textSecondary,
            fontSize: 14,
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text(
              'Keep Order',
              style: GoogleFonts.inter(
                color: AppColors.textSecondary,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _cancelOrder(order);
            },
            child: Text(
              'Cancel Order',
              style: GoogleFonts.inter(
                color: AppColors.error,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _cancelOrder(OrderModel order) async {
    final orderProvider = context.read<OrderProvider>();
    await orderProvider.cancelOrder(order.orderNumber);

    if (mounted) {
      if (orderProvider.error != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              orderProvider.error!,
              style: GoogleFonts.inter(
                color: AppColors.textPrimary,
                fontSize: 14,
              ),
            ),
            backgroundColor: AppColors.error,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
          ),
        );
      } else {
        // Refresh the order detail
        await orderProvider.getOrderDetail(widget.orderId);

        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(
                'Order has been cancelled successfully.',
                style: GoogleFonts.inter(
                  color: AppColors.textPrimary,
                  fontSize: 14,
                ),
              ),
              backgroundColor: AppColors.success,
              behavior: SnackBarBehavior.floating,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
          );
        }
      }
    }
  }

  Widget _buildStatusChip(OrderStatus status) {
    final Color chipColor;
    final Color textColor;

    switch (status) {
      case OrderStatus.pending:
      case OrderStatus.confirmed:
        chipColor = AppColors.gold;
        textColor = AppColors.background;
      case OrderStatus.processing:
      case OrderStatus.shipped:
        chipColor = const Color(0xFF2196F3);
        textColor = Colors.white;
      case OrderStatus.delivered:
        chipColor = AppColors.success;
        textColor = Colors.white;
      case OrderStatus.cancelled:
      case OrderStatus.returned:
        chipColor = AppColors.error;
        textColor = Colors.white;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      decoration: BoxDecoration(
        color: chipColor,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        status.displayName,
        style: GoogleFonts.inter(
          color: textColor,
          fontSize: 12,
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }
}

class _ProgressStep {
  final String label;
  final IconData icon;
  final bool isCompleted;

  const _ProgressStep({
    required this.label,
    required this.icon,
    required this.isCompleted,
  });
}
