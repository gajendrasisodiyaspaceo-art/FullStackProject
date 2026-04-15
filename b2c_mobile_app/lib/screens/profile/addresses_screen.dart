import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:b2c_mobile_app/config/app_theme.dart';
import 'package:b2c_mobile_app/models/address_model.dart';
import 'package:b2c_mobile_app/services/user_service.dart';
import 'package:b2c_mobile_app/widgets/common/dark_text_field.dart';
import 'package:b2c_mobile_app/widgets/common/gold_button.dart';
import 'package:b2c_mobile_app/widgets/common/loading_widget.dart';

class AddressesScreen extends StatefulWidget {
  const AddressesScreen({super.key});

  @override
  State<AddressesScreen> createState() => _AddressesScreenState();
}

class _AddressesScreenState extends State<AddressesScreen> {
  final UserService _userService = UserService();

  List<AddressModel> _addresses = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchAddresses();
  }

  Future<void> _fetchAddresses() async {
    setState(() => _isLoading = true);

    try {
      final response = await _userService.getAddresses();
      final data = response.data['data'] ?? response.data;
      final List<dynamic> addressList =
          data is List ? data : (data['addresses'] ?? []);

      setState(() {
        _addresses = addressList
            .map((json) => AddressModel.fromJson(json as Map<String, dynamic>))
            .toList();
      });
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'Failed to load addresses',
              style: GoogleFonts.inter(color: AppColors.textPrimary),
            ),
            backgroundColor: AppColors.error,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
          ),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isLoading = false);
      }
    }
  }

  Future<void> _deleteAddress(String id) async {
    try {
      await _userService.deleteAddress(id);
      setState(() {
        _addresses.removeWhere((address) => address.id == id);
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'Address deleted',
              style: GoogleFonts.inter(color: AppColors.background),
            ),
            backgroundColor: AppColors.success,
            behavior: SnackBarBehavior.floating,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'Failed to delete address',
              style: GoogleFonts.inter(color: AppColors.textPrimary),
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

  Future<void> _setDefaultAddress(String id) async {
    try {
      await _userService.setDefaultAddress(id);
      await _fetchAddresses();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              'Failed to set default address',
              style: GoogleFonts.inter(color: AppColors.textPrimary),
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

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'My Addresses',
          style: GoogleFonts.playfairDisplay(
            color: AppColors.textPrimary,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.add, color: AppColors.gold),
            onPressed: () => _showAddAddressSheet(),
          ),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const LoadingWidget(message: 'Loading addresses...');
    }

    if (_addresses.isEmpty) {
      return _buildEmptyState();
    }

    return _buildAddressList();
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(
            Icons.location_on_outlined,
            color: AppColors.gold,
            size: 80,
          ),
          const SizedBox(height: 16),
          Text(
            'No Addresses',
            style: GoogleFonts.playfairDisplay(
              color: AppColors.textPrimary,
              fontSize: 22,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Add a delivery address',
            style: GoogleFonts.inter(
              color: AppColors.textSecondary,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 24),
          GoldButton(
            text: 'Add Address',
            width: 200,
            onPressed: () => _showAddAddressSheet(),
          ),
        ],
      ),
    );
  }

  Widget _buildAddressList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _addresses.length,
      itemBuilder: (context, index) {
        final address = _addresses[index];
        return _buildAddressCard(address);
      },
    );
  }

  Widget _buildAddressCard(AddressModel address) {
    return Container(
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
              if (address.isDefault) ...[
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: AppColors.gold,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    'Default',
                    style: GoogleFonts.inter(
                      color: AppColors.background,
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
              ],
              Expanded(
                child: Text(
                  address.fullName,
                  style: GoogleFonts.inter(
                    color: AppColors.textPrimary,
                    fontSize: 16,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
              PopupMenuButton<String>(
                icon: const Icon(
                  Icons.more_vert,
                  color: AppColors.textMuted,
                  size: 20,
                ),
                color: AppColors.surface,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                  side: const BorderSide(
                    color: AppColors.border,
                    width: 0.5,
                  ),
                ),
                onSelected: (value) {
                  switch (value) {
                    case 'edit':
                      _showAddAddressSheet(editAddress: address);
                      break;
                    case 'delete':
                      _showDeleteConfirmation(address);
                      break;
                    case 'default':
                      _setDefaultAddress(address.id);
                      break;
                  }
                },
                itemBuilder: (context) => [
                  PopupMenuItem(
                    value: 'edit',
                    child: Row(
                      children: [
                        const Icon(Icons.edit_outlined,
                            color: AppColors.textSecondary, size: 18),
                        const SizedBox(width: 8),
                        Text(
                          'Edit',
                          style: GoogleFonts.inter(
                            color: AppColors.textPrimary,
                            fontSize: 14,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (!address.isDefault)
                    PopupMenuItem(
                      value: 'default',
                      child: Row(
                        children: [
                          const Icon(Icons.check_circle_outline,
                              color: AppColors.textSecondary, size: 18),
                          const SizedBox(width: 8),
                          Text(
                            'Set as Default',
                            style: GoogleFonts.inter(
                              color: AppColors.textPrimary,
                              fontSize: 14,
                            ),
                          ),
                        ],
                      ),
                    ),
                  PopupMenuItem(
                    value: 'delete',
                    child: Row(
                      children: [
                        const Icon(Icons.delete_outline,
                            color: AppColors.error, size: 18),
                        const SizedBox(width: 8),
                        Text(
                          'Delete',
                          style: GoogleFonts.inter(
                            color: AppColors.error,
                            fontSize: 14,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            address.phone,
            style: GoogleFonts.inter(
              color: AppColors.textSecondary,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            address.fullAddress,
            style: GoogleFonts.inter(
              color: AppColors.textMuted,
              fontSize: 14,
            ),
          ),
        ],
      ),
    );
  }

  void _showDeleteConfirmation(AddressModel address) {
    showDialog(
      context: context,
      builder: (dialogContext) {
        return AlertDialog(
          backgroundColor: AppColors.surface,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          title: Text(
            'Delete Address',
            style: GoogleFonts.playfairDisplay(
              color: AppColors.textPrimary,
              fontSize: 20,
              fontWeight: FontWeight.w600,
            ),
          ),
          content: Text(
            'Are you sure you want to delete this address?',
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
              onPressed: () {
                Navigator.pop(dialogContext);
                _deleteAddress(address.id);
              },
              child: Text(
                'Delete',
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

  void _showAddAddressSheet({AddressModel? editAddress}) {
    final nameController =
        TextEditingController(text: editAddress?.fullName ?? '');
    final phoneController =
        TextEditingController(text: editAddress?.phone ?? '');
    final addressLine1Controller =
        TextEditingController(text: editAddress?.addressLine1 ?? '');
    final addressLine2Controller =
        TextEditingController(text: editAddress?.addressLine2 ?? '');
    final cityController =
        TextEditingController(text: editAddress?.city ?? '');
    final stateController =
        TextEditingController(text: editAddress?.state ?? '');
    final postalCodeController =
        TextEditingController(text: editAddress?.postalCode ?? '');
    final countryController =
        TextEditingController(text: editAddress?.country ?? 'SA');
    bool isDefault = editAddress?.isDefault ?? false;
    bool isSaving = false;

    final formKey = GlobalKey<FormState>();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (sheetContext) {
        return StatefulBuilder(
          builder: (builderContext, setSheetState) {
            return Container(
              decoration: const BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
              ),
              padding: EdgeInsets.only(
                left: 24,
                right: 24,
                top: 16,
                bottom: MediaQuery.of(builderContext).viewInsets.bottom + 24,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Drag handle
                    Center(
                      child: Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(
                          color: AppColors.surfaceLight,
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      editAddress != null ? 'Edit Address' : 'Add Address',
                      style: GoogleFonts.playfairDisplay(
                        color: AppColors.textPrimary,
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 24),
                    Form(
                      key: formKey,
                      child: Column(
                        children: [
                          DarkTextField(
                            label: 'Full Name',
                            controller: nameController,
                            validator: (value) {
                              if (value == null || value.trim().isEmpty) {
                                return 'Please enter a name';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 16),
                          DarkTextField(
                            label: 'Phone (9 digits)',
                            controller: phoneController,
                            keyboardType: TextInputType.phone,
                            validator: (value) {
                              if (value == null || value.trim().isEmpty) {
                                return 'Please enter a phone number';
                              }
                              final phone = value.trim();
                              if (!RegExp(r'^5[0-9]{8}$').hasMatch(phone)) {
                                return 'Phone must be 9 digits and start with 5';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 16),
                          DarkTextField(
                            label: 'Address Line 1',
                            controller: addressLine1Controller,
                            validator: (value) {
                              if (value == null || value.trim().isEmpty) {
                                return 'Please enter an address';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 16),
                          DarkTextField(
                            label: 'Address Line 2 (Optional)',
                            controller: addressLine2Controller,
                          ),
                          const SizedBox(height: 16),
                          DarkTextField(
                            label: 'City',
                            controller: cityController,
                            validator: (value) {
                              if (value == null || value.trim().isEmpty) {
                                return 'Please enter a city';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              Expanded(
                                child: DarkTextField(
                                  label: 'State',
                                  controller: stateController,
                                  validator: (value) {
                                    if (value == null ||
                                        value.trim().isEmpty) {
                                      return 'Required';
                                    }
                                    return null;
                                  },
                                ),
                              ),
                              const SizedBox(width: 16),
                              Expanded(
                                child: DarkTextField(
                                  label: 'Postal Code',
                                  controller: postalCodeController,
                                  keyboardType: TextInputType.number,
                                  validator: (value) {
                                    if (value == null ||
                                        value.trim().isEmpty) {
                                      return 'Required';
                                    }
                                    return null;
                                  },
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),
                          DarkTextField(
                            label: 'Country Code (e.g. SA)',
                            controller: countryController,
                            validator: (value) {
                              if (value == null || value.trim().isEmpty) {
                                return 'Please enter a country code';
                              }
                              if (value.trim().length > 2) {
                                return 'Use 2-letter code (e.g. SA)';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 8),
                          Row(
                            children: [
                              Checkbox(
                                value: isDefault,
                                onChanged: (value) {
                                  setSheetState(() {
                                    isDefault = value ?? false;
                                  });
                                },
                                activeColor: AppColors.gold,
                                checkColor: AppColors.background,
                                side: const BorderSide(
                                  color: AppColors.textMuted,
                                ),
                              ),
                              Text(
                                'Set as default address',
                                style: GoogleFonts.inter(
                                  color: AppColors.textSecondary,
                                  fontSize: 14,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 24),
                          GoldButton(
                            text: 'Save Address',
                            isLoading: isSaving,
                            onPressed: () async {
                              if (!formKey.currentState!.validate()) return;

                              setSheetState(() => isSaving = true);

                              try {
                                final addressData = {
                                  'fullName': nameController.text.trim(),
                                  'phone': phoneController.text.trim(),
                                  'addressLine1':
                                      addressLine1Controller.text.trim(),
                                  'addressLine2':
                                      addressLine2Controller.text.trim(),
                                  'city': cityController.text.trim(),
                                  'state': stateController.text.trim(),
                                  'postalCode':
                                      postalCodeController.text.trim(),
                                  'country': countryController.text.trim(),
                                  'isDefault': isDefault,
                                };

                                if (editAddress != null) {
                                  await _userService.updateAddress(
                                    editAddress.id,
                                    addressData,
                                  );
                                } else {
                                  await _userService.addAddress(addressData);
                                }

                                if (mounted) {
                                  Navigator.pop(context);
                                  await _fetchAddresses();

                                  if (mounted) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(
                                        content: Text(
                                          editAddress != null
                                              ? 'Address updated'
                                              : 'Address added',
                                          style: GoogleFonts.inter(
                                            color: AppColors.background,
                                          ),
                                        ),
                                        backgroundColor: AppColors.success,
                                        behavior: SnackBarBehavior.floating,
                                        shape: RoundedRectangleBorder(
                                          borderRadius:
                                              BorderRadius.circular(8),
                                        ),
                                      ),
                                    );
                                  }
                                }
                              } catch (e) {
                                setSheetState(() => isSaving = false);

                                if (mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text(
                                        'Failed to save address',
                                        style: GoogleFonts.inter(
                                          color: AppColors.textPrimary,
                                        ),
                                      ),
                                      backgroundColor: AppColors.error,
                                      behavior: SnackBarBehavior.floating,
                                      shape: RoundedRectangleBorder(
                                        borderRadius:
                                            BorderRadius.circular(8),
                                      ),
                                    ),
                                  );
                                }
                              }
                            },
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }
}
