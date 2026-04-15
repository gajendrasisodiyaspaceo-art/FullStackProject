import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';

import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/config/routes.dart';
import 'package:b2c_mobile_app/models/address_model.dart';
import 'package:b2c_mobile_app/models/cart_model.dart';
import 'package:b2c_mobile_app/providers/cart_provider.dart';
import 'package:b2c_mobile_app/providers/order_provider.dart';
import 'package:b2c_mobile_app/services/user_service.dart';
import 'package:b2c_mobile_app/widgets/common/gold_button.dart';
import 'package:b2c_mobile_app/widgets/common/gold_divider.dart';
import 'package:b2c_mobile_app/widgets/common/dark_text_field.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';

class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key});

  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  static final NumberFormat _currencyFormat =
      NumberFormat.currency(symbol: '\$');

  final UserService _userService = UserService();

  AddressModel? _selectedAddress;
  String _selectedPaymentMethod = 'cash_on_delivery';
  final TextEditingController _notesController = TextEditingController();
  bool _isPlacingOrder = false;
  bool _isLoadingAddresses = true;

  List<AddressModel> _addresses = [];

  final List<Map<String, dynamic>> _paymentMethods = [
    {
      'id': 'cash_on_delivery',
      'name': 'Cash on Delivery',
      'icon': Icons.money_outlined,
    },
    {
      'id': 'credit_card',
      'name': 'Credit Card',
      'icon': Icons.credit_card_outlined,
    },
    {
      'id': 'debit_card',
      'name': 'Debit Card',
      'icon': Icons.account_balance_outlined,
    },
  ];

  @override
  void initState() {
    super.initState();
    _fetchAddresses();
    // Refresh cart from backend to ensure data is not stale
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<CartProvider>().getCart();
    });
  }

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _fetchAddresses() async {
    setState(() => _isLoadingAddresses = true);

    try {
      final response = await _userService.getAddresses();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> addressList =
          data is List ? data : (data['addresses'] ?? []);

      if (mounted) {
        setState(() {
          _addresses = addressList
              .map((json) =>
                  AddressModel.fromJson(json as Map<String, dynamic>))
              .toList();

          // Auto-select the default address, or the first one
          if (_selectedAddress == null && _addresses.isNotEmpty) {
            _selectedAddress = _addresses.firstWhere(
              (a) => a.isDefault,
              orElse: () => _addresses.first,
            );
          }
        });
      }
    } catch (e) {
      // Addresses will remain empty; the UI already handles this case
    } finally {
      if (mounted) {
        setState(() => _isLoadingAddresses = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final cart = context.watch<CartProvider>().cart;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Checkout',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      body: cart == null
          ? const Center(
              child: LoadingWidget(message: 'Loading checkout...'),
            )
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildShippingAddressSection(),
                  const SizedBox(height: 24),
                  _buildPaymentMethodSection(),
                  const SizedBox(height: 24),
                  _buildOrderSummarySection(cart),
                  const SizedBox(height: 24),
                  _buildOrderNotesSection(),
                  const SizedBox(height: 32),
                  GoldButton(
                    text: 'Place Order',
                    isLoading: _isPlacingOrder,
                    onPressed: _isPlacingOrder ? null : () => _placeOrder(cart),
                  ),
                  const SizedBox(height: 32),
                ],
              ),
            ),
    );
  }

  Widget _buildSectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Text(
        title,
        style: GoogleFonts.playfairDisplay(
          color: AppColors.textPrimary,
          fontSize: 18,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  Widget _buildShippingAddressSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Shipping Address'),
        if (_isLoadingAddresses)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(vertical: 24),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(12),
            ),
            child: const Center(
              child: SizedBox(
                width: 24,
                height: 24,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  valueColor: AlwaysStoppedAnimation<Color>(AppColors.gold),
                ),
              ),
            ),
          )
        else if (_selectedAddress == null && _addresses.isEmpty)
          _buildAddAddressCard()
        else if (_selectedAddress != null)
          _buildSelectedAddressCard(_selectedAddress!)
        else
          _buildSelectedAddressCard(_addresses.first),
      ],
    );
  }

  Widget _buildAddAddressCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(vertical: 24),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: AppColors.border,
          style: BorderStyle.solid,
        ),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(
            Icons.location_on_outlined,
            color: AppColors.gold,
            size: 40,
          ),
          const SizedBox(height: 8),
          Text(
            'Add Shipping Address',
            style: GoogleFonts.inter(
              color: AppColors.textSecondary,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 8),
          TextButton(
            onPressed: () async {
              await Navigator.pushNamed(context, AppRoutes.addresses);
              _fetchAddresses();
            },
            child: Text(
              'Add Address',
              style: GoogleFonts.inter(
                color: AppColors.gold,
                fontSize: 14,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSelectedAddressCard(AddressModel address) {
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
                  address.fullName,
                  style: GoogleFonts.inter(
                    color: AppColors.textPrimary,
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              TextButton(
                onPressed: () async {
                  await Navigator.pushNamed(context, AppRoutes.addresses);
                  _fetchAddresses();
                },
                child: Text(
                  'Change',
                  style: GoogleFonts.inter(
                    color: AppColors.gold,
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            ],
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
    );
  }

  Widget _buildPaymentMethodSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Payment Method'),
        ..._paymentMethods.map((method) {
          final isSelected = _selectedPaymentMethod == method['id'];
          return GestureDetector(
            onTap: () {
              setState(() {
                _selectedPaymentMethod = method['id'] as String;
              });
            },
            child: Container(
              margin: const EdgeInsets.only(bottom: 8),
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: isSelected ? AppColors.gold : AppColors.border,
                  width: isSelected ? 1.5 : 1,
                ),
              ),
              child: Row(
                children: [
                  Icon(
                    method['icon'] as IconData,
                    color: isSelected ? AppColors.gold : AppColors.textSecondary,
                    size: 24,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      method['name'] as String,
                      style: GoogleFonts.inter(
                        color: AppColors.textPrimary,
                        fontSize: 14,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                  Container(
                    width: 22,
                    height: 22,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      border: Border.all(
                        color:
                            isSelected ? AppColors.gold : AppColors.textMuted,
                        width: 2,
                      ),
                    ),
                    child: isSelected
                        ? Center(
                            child: Container(
                              width: 12,
                              height: 12,
                              decoration: const BoxDecoration(
                                shape: BoxShape.circle,
                                color: AppColors.gold,
                              ),
                            ),
                          )
                        : null,
                  ),
                ],
              ),
            ),
          );
        }),
      ],
    );
  }

  Widget _buildOrderSummarySection(CartModel cart) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Order Summary'),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            children: [
              ...cart.items.map((item) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(
                            item.product.name,
                            style: GoogleFonts.inter(
                              color: AppColors.textPrimary,
                              fontSize: 13,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          '${item.quantity} x ${_currencyFormat.format(item.price)}',
                          style: GoogleFonts.inter(
                            color: AppColors.textSecondary,
                            fontSize: 12,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Text(
                          _currencyFormat.format(item.total),
                          style: GoogleFonts.inter(
                            color: AppColors.textPrimary,
                            fontSize: 13,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  )),
              const SizedBox(height: 4),
              const GoldDivider(),
              const SizedBox(height: 8),
              _buildPriceRow('Subtotal', cart.subtotal),
              if (cart.discount > 0) ...[
                const SizedBox(height: 4),
                _buildPriceRow(
                  'Discount',
                  -cart.discount,
                  color: AppColors.success,
                ),
              ],
              const SizedBox(height: 4),
              _buildPriceRow('Tax', cart.tax),
              const SizedBox(height: 4),
              _buildPriceRow('Shipping', 0.0),
              const SizedBox(height: 8),
              const GoldDivider(),
              const SizedBox(height: 8),
              _buildPriceRow(
                'Total',
                cart.total,
                isBold: true,
                isGold: true,
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildOrderNotesSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Order Notes'),
        Text(
          '(Optional)',
          style: GoogleFonts.inter(
            color: AppColors.textMuted,
            fontSize: 12,
          ),
        ),
        const SizedBox(height: 8),
        DarkTextField(
          hint: 'Add any special instructions...',
          controller: _notesController,
          maxLines: 3,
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

  Future<void> _placeOrder(CartModel cart) async {
    // Validate address selection
    if (_selectedAddress == null && _addresses.isEmpty) {
      _showErrorSnackBar('Please add a shipping address before placing order.');
      return;
    }

    final address = _selectedAddress ?? _addresses.first;

    setState(() {
      _isPlacingOrder = true;
    });

    try {
      final orderProvider = context.read<OrderProvider>();
      final cartProvider = context.read<CartProvider>();

      final orderData = <String, dynamic>{
        'shippingAddressId': address.id,
        'paymentMethod': _selectedPaymentMethod,
        if (_notesController.text.trim().isNotEmpty)
          'notes': _notesController.text.trim(),
      };

      final order = await orderProvider.createOrder(orderData);

      if (order != null && mounted) {
        // Clear the cart after successful order
        await cartProvider.clearCart();

        if (mounted) {
          _showSuccessDialog(order.orderNumber);
        }
      } else if (mounted) {
        final error = orderProvider.error ?? 'Failed to place order.';
        _showErrorSnackBar(error);
      }
    } catch (e) {
      if (mounted) {
        _showErrorSnackBar('Something went wrong. Please try again.');
      }
    } finally {
      if (mounted) {
        setState(() {
          _isPlacingOrder = false;
        });
      }
    }
  }

  void _showErrorSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          message,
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

  void _showSuccessDialog(String orderNumber) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const SizedBox(height: 8),
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.success.withValues(alpha: 0.15),
              ),
              child: const Icon(
                Icons.check_circle_outline,
                color: AppColors.success,
                size: 48,
              ),
            ),
            const SizedBox(height: 20),
            Text(
              'Order Placed!',
              style: GoogleFonts.playfairDisplay(
                color: AppColors.textPrimary,
                fontSize: 22,
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Your order #$orderNumber has been placed successfully.',
              textAlign: TextAlign.center,
              style: GoogleFonts.inter(
                color: AppColors.textSecondary,
                fontSize: 14,
              ),
            ),
            const SizedBox(height: 24),
            GoldButton(
              text: 'View Orders',
              onPressed: () {
                Navigator.pop(context); // Close dialog
                // Go to Home first, then push Orders on top
                Navigator.pushNamedAndRemoveUntil(
                  context,
                  AppRoutes.home,
                  (route) => false,
                );
                Navigator.pushNamed(context, AppRoutes.orders);
              },
            ),
            const SizedBox(height: 12),
            TextButton(
              onPressed: () {
                Navigator.pop(context); // Close dialog
                Navigator.pushNamedAndRemoveUntil(
                  context,
                  AppRoutes.home,
                  (route) => false,
                );
              },
              child: Text(
                'Continue Shopping',
                style: GoogleFonts.inter(
                  color: AppColors.gold,
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
