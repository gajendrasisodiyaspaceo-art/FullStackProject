import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';

import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/models/return_model.dart';
import 'package:b2c_mobile_app/providers/return_provider.dart';
import 'package:b2c_mobile_app/widgets/common/gold_divider.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';

class ReturnDetailScreen extends StatefulWidget {
  final String returnNumber;

  const ReturnDetailScreen({
    super.key,
    required this.returnNumber,
  });

  @override
  State<ReturnDetailScreen> createState() => _ReturnDetailScreenState();
}

class _ReturnDetailScreenState extends State<ReturnDetailScreen> {
  static final NumberFormat _currencyFormat =
      NumberFormat.currency(symbol: '\$');
  static final DateFormat _dateFormat =
      DateFormat('MMM dd, yyyy \'at\' hh:mm a');

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<ReturnProvider>().getReturnDetail(widget.returnNumber);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Return Details',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      body: Consumer<ReturnProvider>(
        builder: (context, returnProvider, child) {
          if (returnProvider.isLoading) {
            return const LoadingWidget(message: 'Loading return details...');
          }

          final returnItem = returnProvider.selectedReturn;

          if (returnItem == null) {
            return Center(
              child: Text(
                'Return not found',
                style: GoogleFonts.inter(
                  color: AppColors.textSecondary,
                  fontSize: 16,
                ),
              ),
            );
          }

          return _buildReturnDetail(returnItem);
        },
      ),
    );
  }

  Widget _buildReturnDetail(ReturnModel returnItem) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildReturnHeader(returnItem),
          const SizedBox(height: 16),
          _buildStatusTimeline(returnItem),
          const SizedBox(height: 16),
          _buildItemsSection(returnItem),
          const SizedBox(height: 16),
          _buildRefundSection(returnItem),
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  Widget _buildReturnHeader(ReturnModel returnItem) {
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
                  'Return #${returnItem.returnNumber}',
                  style: GoogleFonts.inter(
                    color: AppColors.textPrimary,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              _buildStatusChip(returnItem.status),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            'Requested on ${_dateFormat.format(returnItem.createdAt)}',
            style: GoogleFonts.inter(
              color: AppColors.textMuted,
              fontSize: 12,
            ),
          ),
          if (returnItem.orderNumber != null) ...[
            const SizedBox(height: 4),
            Text(
              'Order #${returnItem.orderNumber}',
              style: GoogleFonts.inter(
                color: AppColors.textSecondary,
                fontSize: 13,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildStatusTimeline(ReturnModel returnItem) {
    final history = returnItem.statusHistory;
    if (history.isEmpty) return const SizedBox.shrink();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Text(
            'Status Timeline',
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
            children: List.generate(history.length, (index) {
              final entry = history[history.length - 1 - index];
              final isFirst = index == 0;
              final isLast = index == history.length - 1;

              return _buildTimelineEntry(entry, isFirst, isLast);
            }),
          ),
        ),
      ],
    );
  }

  Widget _buildTimelineEntry(
      ReturnStatusHistory entry, bool isFirst, bool isLast) {
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 24,
            child: Column(
              children: [
                Container(
                  width: 12,
                  height: 12,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isFirst ? AppColors.gold : AppColors.border,
                    border: Border.all(
                      color: isFirst ? AppColors.gold : AppColors.border,
                      width: 2,
                    ),
                  ),
                ),
                if (!isLast)
                  Expanded(
                    child: Container(
                      width: 2,
                      color: AppColors.border,
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    entry.status.displayName,
                    style: GoogleFonts.inter(
                      color: isFirst
                          ? AppColors.textPrimary
                          : AppColors.textSecondary,
                      fontSize: 14,
                      fontWeight:
                          isFirst ? FontWeight.w600 : FontWeight.w400,
                    ),
                  ),
                  if (entry.note != null && entry.note!.isNotEmpty) ...[
                    const SizedBox(height: 2),
                    Text(
                      entry.note!,
                      style: GoogleFonts.inter(
                        color: AppColors.textMuted,
                        fontSize: 12,
                      ),
                    ),
                  ],
                  const SizedBox(height: 2),
                  Text(
                    _dateFormat.format(entry.createdAt),
                    style: GoogleFonts.inter(
                      color: AppColors.textMuted,
                      fontSize: 11,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildItemsSection(ReturnModel returnItem) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Text(
            'Items Being Returned',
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
            children: List.generate(returnItem.items.length, (index) {
              final item = returnItem.items[index];
              return Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      children: [
                        Container(
                          width: 40,
                          height: 40,
                          decoration: BoxDecoration(
                            color: AppColors.surfaceLight,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: const Icon(
                            Icons.inventory_2_outlined,
                            color: AppColors.textMuted,
                            size: 20,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Qty: ${item.quantity}',
                                style: GoogleFonts.inter(
                                  color: AppColors.textPrimary,
                                  fontSize: 14,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Reason: ${item.reason.displayName}',
                                style: GoogleFonts.inter(
                                  color: AppColors.textSecondary,
                                  fontSize: 12,
                                ),
                              ),
                              if (item.notes != null &&
                                  item.notes!.isNotEmpty) ...[
                                const SizedBox(height: 2),
                                Text(
                                  item.notes!,
                                  style: GoogleFonts.inter(
                                    color: AppColors.textMuted,
                                    fontSize: 12,
                                  ),
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ],
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (index < returnItem.items.length - 1)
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

  Widget _buildRefundSection(ReturnModel returnItem) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Text(
            'Refund Information',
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
              _buildInfoRow(
                'Status',
                returnItem.status.displayName,
              ),
              const SizedBox(height: 8),
              if (returnItem.refundMethod != null) ...[
                _buildInfoRow(
                  'Refund Method',
                  _formatRefundMethod(returnItem.refundMethod!),
                ),
                const SizedBox(height: 8),
              ],
              if (returnItem.refundAmount != null) ...[
                const GoldDivider(),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Refund Amount',
                      style: GoogleFonts.inter(
                        color: AppColors.textPrimary,
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    Text(
                      _currencyFormat.format(returnItem.refundAmount),
                      style: GoogleFonts.inter(
                        color: AppColors.gold,
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ],
              if (returnItem.refundAmount == null)
                Text(
                  'Refund amount will be determined after review.',
                  style: GoogleFonts.inter(
                    color: AppColors.textMuted,
                    fontSize: 13,
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(
          label,
          style: GoogleFonts.inter(
            color: AppColors.textSecondary,
            fontSize: 14,
          ),
        ),
        Text(
          value,
          style: GoogleFonts.inter(
            color: AppColors.textPrimary,
            fontSize: 14,
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }

  String _formatRefundMethod(String method) {
    switch (method) {
      case 'original_payment':
        return 'Original Payment';
      case 'wallet':
        return 'Wallet';
      case 'bank_transfer':
        return 'Bank Transfer';
      default:
        return method;
    }
  }

  Widget _buildStatusChip(ReturnStatus status) {
    final Color chipColor;
    final Color textColor;

    switch (status) {
      case ReturnStatus.requested:
      case ReturnStatus.approved:
        chipColor = AppColors.gold;
        textColor = AppColors.background;
      case ReturnStatus.picked_up:
      case ReturnStatus.received:
      case ReturnStatus.refund_initiated:
        chipColor = const Color(0xFF2196F3);
        textColor = Colors.white;
      case ReturnStatus.completed:
        chipColor = AppColors.success;
        textColor = Colors.white;
      case ReturnStatus.rejected:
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
