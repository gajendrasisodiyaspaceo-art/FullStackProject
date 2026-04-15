enum DiscountType {
  percentage,
  fixed;

  String get displayName {
    switch (this) {
      case DiscountType.percentage:
        return 'Percentage';
      case DiscountType.fixed:
        return 'Fixed';
    }
  }

  static DiscountType fromString(String value) {
    return DiscountType.values.firstWhere(
      (type) => type.name == value.toLowerCase(),
      orElse: () => DiscountType.percentage,
    );
  }
}

class CouponModel {
  final String id;
  final String code;
  final DiscountType discountType;
  final double discountValue;
  final double? minOrderAmount;
  final double? maxDiscount;
  final DateTime? expiresAt;
  final bool isActive;

  const CouponModel({
    required this.id,
    required this.code,
    required this.discountType,
    required this.discountValue,
    this.minOrderAmount,
    this.maxDiscount,
    this.expiresAt,
    this.isActive = true,
  });

  bool get isExpired =>
      expiresAt != null && expiresAt!.isBefore(DateTime.now());

  bool get isValid => isActive && !isExpired;

  double calculateDiscount(double orderAmount) {
    if (!isValid) return 0.0;
    if (minOrderAmount != null && orderAmount < minOrderAmount!) return 0.0;

    double discount;
    if (discountType == DiscountType.percentage) {
      discount = orderAmount * (discountValue / 100);
    } else {
      discount = discountValue;
    }

    if (maxDiscount != null && discount > maxDiscount!) {
      discount = maxDiscount!;
    }

    return discount > orderAmount ? orderAmount : discount;
  }

  factory CouponModel.fromJson(Map<String, dynamic> json) {
    return CouponModel(
      id: json['id'] as String,
      code: json['code'] as String,
      discountType:
          DiscountType.fromString(json['discountType'] as String? ?? 'percentage'),
      discountValue: (json['discountValue'] as num).toDouble(),
      minOrderAmount: (json['minOrderAmount'] as num?)?.toDouble(),
      maxDiscount: (json['maxDiscount'] as num?)?.toDouble(),
      expiresAt: json['expiresAt'] != null
          ? DateTime.parse(json['expiresAt'] as String)
          : null,
      isActive: json['isActive'] as bool? ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'code': code,
      'discountType': discountType.name,
      'discountValue': discountValue,
      'minOrderAmount': minOrderAmount,
      'maxDiscount': maxDiscount,
      'expiresAt': expiresAt?.toIso8601String(),
      'isActive': isActive,
    };
  }

  CouponModel copyWith({
    String? id,
    String? code,
    DiscountType? discountType,
    double? discountValue,
    double? minOrderAmount,
    double? maxDiscount,
    DateTime? expiresAt,
    bool? isActive,
  }) {
    return CouponModel(
      id: id ?? this.id,
      code: code ?? this.code,
      discountType: discountType ?? this.discountType,
      discountValue: discountValue ?? this.discountValue,
      minOrderAmount: minOrderAmount ?? this.minOrderAmount,
      maxDiscount: maxDiscount ?? this.maxDiscount,
      expiresAt: expiresAt ?? this.expiresAt,
      isActive: isActive ?? this.isActive,
    );
  }

  @override
  String toString() {
    return 'CouponModel(id: $id, code: $code, discountType: ${discountType.displayName}, discountValue: $discountValue)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is CouponModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
