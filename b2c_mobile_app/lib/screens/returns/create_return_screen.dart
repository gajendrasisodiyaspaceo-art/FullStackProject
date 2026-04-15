import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';

import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/models/order_model.dart';
import 'package:b2c_mobile_app/models/return_model.dart';
import 'package:b2c_mobile_app/providers/return_provider.dart';

class CreateReturnScreen extends StatefulWidget {
  final String orderId;
  final List<OrderItem> items;

  const CreateReturnScreen({
    super.key,
    required this.orderId,
    required this.items,
  });

  @override
  State<CreateReturnScreen> createState() => _CreateReturnScreenState();
}

class _CreateReturnScreenState extends State<CreateReturnScreen> {
  final Map<String, bool> _selectedItems = {};
  final Map<String, int> _quantities = {};
  final Map<String, ReturnReason> _reasons = {};
  final Map<String, TextEditingController> _notesControllers = {};

  @override
  void initState() {
    super.initState();
    for (final item in widget.items) {
      _selectedItems[item.id] = false;
      _quantities[item.id] = 1;
      _reasons[item.id] = ReturnReason.defective;
      _notesControllers[item.id] = TextEditingController();
    }
  }

  @override
  void dispose() {
    for (final controller in _notesControllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  bool get _hasSelectedItems =>
      _selectedItems.values.any((selected) => selected);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Request Return',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(
                  'Select items to return',
                  style: GoogleFonts.inter(
                    color: AppColors.textSecondary,
                    fontSize: 14,
                  ),
                ),
                const SizedBox(height: 16),
                ...widget.items.map((item) => _buildItemCard(item)),
              ],
            ),
          ),
          _buildSubmitButton(),
        ],
      ),
    );
  }

  Widget _buildItemCard(OrderItem item) {
    final isSelected = _selectedItems[item.id] ?? false;

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        border: isSelected
            ? Border.all(color: AppColors.gold, width: 1.5)
            : null,
      ),
      child: Column(
        children: [
          // Item header with checkbox
          InkWell(
            onTap: () {
              setState(() {
                _selectedItems[item.id] = !isSelected;
              });
            },
            borderRadius: const BorderRadius.vertical(
              top: Radius.circular(12),
            ),
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  SizedBox(
                    width: 24,
                    height: 24,
                    child: Checkbox(
                      value: isSelected,
                      onChanged: (value) {
                        setState(() {
                          _selectedItems[item.id] = value ?? false;
                        });
                      },
                      activeColor: AppColors.gold,
                      checkColor: AppColors.background,
                      side: const BorderSide(
                        color: AppColors.border,
                        width: 1.5,
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(4),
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
                            fontWeight: FontWeight.w500,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Ordered qty: ${item.quantity}',
                          style: GoogleFonts.inter(
                            color: AppColors.textMuted,
                            fontSize: 12,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
          // Expanded options when selected
          if (isSelected) ...[
            const Divider(
              color: AppColors.divider,
              height: 1,
              indent: 12,
              endIndent: 12,
            ),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Quantity selector
                  _buildQuantitySelector(item),
                  const SizedBox(height: 12),
                  // Reason dropdown
                  _buildReasonDropdown(item),
                  const SizedBox(height: 12),
                  // Notes field
                  _buildNotesField(item),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildQuantitySelector(OrderItem item) {
    final currentQty = _quantities[item.id] ?? 1;

    return Row(
      children: [
        Text(
          'Quantity to return',
          style: GoogleFonts.inter(
            color: AppColors.textSecondary,
            fontSize: 13,
          ),
        ),
        const Spacer(),
        Container(
          decoration: BoxDecoration(
            border: Border.all(color: AppColors.border),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              _buildQtyButton(
                icon: Icons.remove,
                onTap: currentQty > 1
                    ? () {
                        setState(() {
                          _quantities[item.id] = currentQty - 1;
                        });
                      }
                    : null,
              ),
              Container(
                constraints: const BoxConstraints(minWidth: 40),
                alignment: Alignment.center,
                child: Text(
                  '$currentQty',
                  style: GoogleFonts.inter(
                    color: AppColors.textPrimary,
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              _buildQtyButton(
                icon: Icons.add,
                onTap: currentQty < item.quantity
                    ? () {
                        setState(() {
                          _quantities[item.id] = currentQty + 1;
                        });
                      }
                    : null,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildQtyButton({
    required IconData icon,
    VoidCallback? onTap,
  }) {
    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.all(8),
        child: Icon(
          icon,
          size: 16,
          color: onTap != null ? AppColors.textPrimary : AppColors.textMuted,
        ),
      ),
    );
  }

  Widget _buildReasonDropdown(OrderItem item) {
    final currentReason = _reasons[item.id] ?? ReturnReason.defective;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Reason for return',
          style: GoogleFonts.inter(
            color: AppColors.textSecondary,
            fontSize: 13,
          ),
        ),
        const SizedBox(height: 6),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.symmetric(horizontal: 12),
          decoration: BoxDecoration(
            color: AppColors.background,
            border: Border.all(color: AppColors.border),
            borderRadius: BorderRadius.circular(12),
          ),
          child: DropdownButtonHideUnderline(
            child: DropdownButton<ReturnReason>(
              value: currentReason,
              isExpanded: true,
              dropdownColor: AppColors.surface,
              style: GoogleFonts.inter(
                color: AppColors.textPrimary,
                fontSize: 14,
              ),
              icon: const Icon(
                Icons.keyboard_arrow_down,
                color: AppColors.textSecondary,
              ),
              items: ReturnReason.values.map((reason) {
                return DropdownMenuItem<ReturnReason>(
                  value: reason,
                  child: Text(
                    reason.displayName,
                    style: GoogleFonts.inter(
                      color: AppColors.textPrimary,
                      fontSize: 14,
                    ),
                  ),
                );
              }).toList(),
              onChanged: (value) {
                if (value != null) {
                  setState(() {
                    _reasons[item.id] = value;
                  });
                }
              },
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildNotesField(OrderItem item) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Additional notes (optional)',
          style: GoogleFonts.inter(
            color: AppColors.textSecondary,
            fontSize: 13,
          ),
        ),
        const SizedBox(height: 6),
        TextField(
          controller: _notesControllers[item.id],
          maxLines: 3,
          maxLength: 500,
          style: GoogleFonts.inter(
            color: AppColors.textPrimary,
            fontSize: 14,
          ),
          decoration: InputDecoration(
            hintText: 'Describe the issue...',
            hintStyle: GoogleFonts.inter(
              color: AppColors.textMuted,
              fontSize: 14,
            ),
            filled: true,
            fillColor: AppColors.background,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: AppColors.border),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: AppColors.border),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide:
                  const BorderSide(color: AppColors.gold, width: 1.5),
            ),
            counterStyle: GoogleFonts.inter(
              color: AppColors.textMuted,
              fontSize: 11,
            ),
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 12,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildSubmitButton() {
    return Consumer<ReturnProvider>(
      builder: (context, returnProvider, child) {
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: const BoxDecoration(
            color: AppColors.surface,
            border: Border(
              top: BorderSide(color: AppColors.divider, width: 0.5),
            ),
          ),
          child: SafeArea(
            child: SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton(
                onPressed:
                    _hasSelectedItems && !returnProvider.isLoading
                        ? _submitReturn
                        : null,
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.gold,
                  foregroundColor: AppColors.background,
                  disabledBackgroundColor: AppColors.surfaceLight,
                  disabledForegroundColor: AppColors.textMuted,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  elevation: 0,
                ),
                child: returnProvider.isLoading
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          valueColor: AlwaysStoppedAnimation<Color>(
                            AppColors.background,
                          ),
                        ),
                      )
                    : Text(
                        'Submit Return Request',
                        style: GoogleFonts.inter(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
              ),
            ),
          ),
        );
      },
    );
  }

  Future<void> _submitReturn() async {
    final selectedItems = <Map<String, dynamic>>[];

    for (final item in widget.items) {
      if (_selectedItems[item.id] == true) {
        final notes = _notesControllers[item.id]?.text.trim() ?? '';
        selectedItems.add({
          'orderItemId': item.id,
          'quantity': _quantities[item.id] ?? 1,
          'reason': (_reasons[item.id] ?? ReturnReason.defective).name,
          if (notes.isNotEmpty) 'notes': notes,
        });
      }
    }

    if (selectedItems.isEmpty) return;

    final data = {
      'orderId': widget.orderId,
      'items': selectedItems,
    };

    final returnProvider = context.read<ReturnProvider>();
    final result = await returnProvider.createReturn(data);

    if (!mounted) return;

    if (result != null) {
      Navigator.pop(context, true);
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
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            returnProvider.error ?? 'Failed to submit return request.',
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
    }
  }
}
