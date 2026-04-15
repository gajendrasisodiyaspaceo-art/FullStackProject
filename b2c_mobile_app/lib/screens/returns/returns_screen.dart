import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';

import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/models/return_model.dart';
import 'package:b2c_mobile_app/providers/return_provider.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';

class ReturnsScreen extends StatefulWidget {
  const ReturnsScreen({super.key});

  @override
  State<ReturnsScreen> createState() => _ReturnsScreenState();
}

class _ReturnsScreenState extends State<ReturnsScreen> {
  static final NumberFormat _currencyFormat =
      NumberFormat.currency(symbol: '\$');
  static final DateFormat _dateFormat = DateFormat('MMM dd, yyyy');

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<ReturnProvider>().getReturns();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18),
          onPressed: () {
            if (Navigator.canPop(context)) {
              Navigator.pop(context);
            } else {
              Navigator.pushNamedAndRemoveUntil(
                context,
                '/home',
                (route) => false,
              );
            }
          },
        ),
        title: Text(
          'My Returns',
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
            return const LoadingWidget(message: 'Loading returns...');
          }

          if (returnProvider.returns.isEmpty) {
            return _buildEmptyReturns();
          }

          return _buildReturnsList(returnProvider.returns);
        },
      ),
    );
  }

  Widget _buildEmptyReturns() {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(
            Icons.assignment_return_outlined,
            color: AppColors.gold,
            size: 80,
          ),
          const SizedBox(height: 16),
          Text(
            'No Returns Yet',
            style: GoogleFonts.playfairDisplay(
              color: AppColors.textPrimary,
              fontSize: 22,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Your return requests will appear here',
            style: GoogleFonts.inter(
              color: AppColors.textSecondary,
              fontSize: 14,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildReturnsList(List<ReturnModel> returns) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: returns.length,
      itemBuilder: (context, index) {
        final returnItem = returns[index];
        return _buildReturnCard(returnItem);
      },
    );
  }

  Widget _buildReturnCard(ReturnModel returnItem) {
    return GestureDetector(
      onTap: () {
        Navigator.pushNamed(
          context,
          '/return-detail',
          arguments: returnItem.returnNumber,
        );
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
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
                Text(
                  '#${returnItem.returnNumber}',
                  style: GoogleFonts.inter(
                    color: AppColors.textPrimary,
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const Spacer(),
                _buildStatusChip(returnItem.status),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              '${returnItem.items.length} item${returnItem.items.length != 1 ? 's' : ''}',
              style: GoogleFonts.inter(
                color: AppColors.textSecondary,
                fontSize: 14,
              ),
            ),
            if (returnItem.orderNumber != null) ...[
              const SizedBox(height: 4),
              Text(
                'Order #${returnItem.orderNumber}',
                style: GoogleFonts.inter(
                  color: AppColors.textMuted,
                  fontSize: 12,
                ),
              ),
            ],
            const SizedBox(height: 4),
            Row(
              children: [
                Text(
                  _dateFormat.format(returnItem.createdAt),
                  style: GoogleFonts.inter(
                    color: AppColors.textMuted,
                    fontSize: 12,
                  ),
                ),
                const Spacer(),
                if (returnItem.refundAmount != null)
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
        ),
      ),
    );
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
