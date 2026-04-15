import 'address_model.dart';

enum OrderStatus {
  pending,
  confirmed,
  processing,
  shipped,
  delivered,
  cancelled,
  returned;

  String get displayName {
    switch (this) {
      case OrderStatus.pending:
        return 'Pending';
      case OrderStatus.confirmed:
        return 'Confirmed';
      case OrderStatus.processing:
        return 'Processing';
      case OrderStatus.shipped:
        return 'Shipped';
      case OrderStatus.delivered:
        return 'Delivered';
      case OrderStatus.cancelled:
        return 'Cancelled';
      case OrderStatus.returned:
        return 'Returned';
    }
  }

  static OrderStatus fromString(String value) {
    return OrderStatus.values.firstWhere(
      (status) => status.name == value.toLowerCase(),
      orElse: () => OrderStatus.pending,
    );
  }
}

class OrderItem {
  final String id;
  final String productId;
  final String productName;
  final String? productImage;
  final int quantity;
  final double price;
  final String? variant;
  final double total;

  const OrderItem({
    required this.id,
    required this.productId,
    required this.productName,
    this.productImage,
    required this.quantity,
    required this.price,
    this.variant,
    required this.total,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    final quantity = json['quantity'] as int;
    final price = (json['unitPrice'] ?? json['price'] as num?)?.toDouble() ?? 0.0;
    return OrderItem(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      productId: (json['product'] ?? json['productId'])?.toString() ?? '',
      productName: _localizedString(json['productName']),
      productImage: json['productImage'] as String?,
      quantity: quantity,
      price: price,
      variant: json['variant']?.toString(),
      total: (json['totalPrice'] ?? json['total'] as num?)?.toDouble() ?? (price * quantity),
    );
  }

  /// Extracts a localized string — handles both "field": "text" and "field": { "en": "text", "ar": "..." }
  static String _localizedString(dynamic value, [String locale = 'en']) {
    if (value is String) return value;
    if (value is Map) return (value[locale] ?? value['en'] ?? '').toString();
    return '';
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'productId': productId,
      'productName': productName,
      'productImage': productImage,
      'quantity': quantity,
      'price': price,
      'variant': variant,
      'total': total,
    };
  }

  OrderItem copyWith({
    String? id,
    String? productId,
    String? productName,
    String? productImage,
    int? quantity,
    double? price,
    String? variant,
    double? total,
  }) {
    return OrderItem(
      id: id ?? this.id,
      productId: productId ?? this.productId,
      productName: productName ?? this.productName,
      productImage: productImage ?? this.productImage,
      quantity: quantity ?? this.quantity,
      price: price ?? this.price,
      variant: variant ?? this.variant,
      total: total ?? this.total,
    );
  }

  @override
  String toString() {
    return 'OrderItem(id: $id, productName: $productName, quantity: $quantity, total: $total)';
  }
}

class OrderModel {
  final String id;
  final String orderNumber;
  final List<OrderItem> items;
  final AddressModel? shippingAddress;
  final OrderStatus status;
  final String paymentStatus;
  final String paymentMethod;
  final double subtotal;
  final double discount;
  final double tax;
  final double shipping;
  final double total;
  final String? trackingNumber;
  final String? notes;
  final DateTime createdAt;

  const OrderModel({
    required this.id,
    required this.orderNumber,
    this.items = const [],
    this.shippingAddress,
    this.status = OrderStatus.pending,
    this.paymentStatus = 'pending',
    this.paymentMethod = 'cod',
    this.subtotal = 0.0,
    this.discount = 0.0,
    this.tax = 0.0,
    this.shipping = 0.0,
    this.total = 0.0,
    this.trackingNumber,
    this.notes,
    required this.createdAt,
  });

  bool get isCancellable =>
      status == OrderStatus.pending || status == OrderStatus.confirmed;

  bool get isReturnable => status == OrderStatus.delivered;

  bool get isTrackable =>
      status == OrderStatus.shipped && trackingNumber != null;

  factory OrderModel.fromJson(Map<String, dynamic> json) {
    return OrderModel(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      orderNumber: (json['orderNumber'] ?? '').toString(),
      items: json['items'] != null
          ? (json['items'] as List<dynamic>)
              .map((item) => OrderItem.fromJson(item as Map<String, dynamic>))
              .toList()
          : [],
      shippingAddress: json['shippingAddress'] != null
          ? AddressModel.fromJson(
              json['shippingAddress'] as Map<String, dynamic>)
          : null,
      status: OrderStatus.fromString(json['status'] as String? ?? 'pending'),
      paymentStatus: json['paymentStatus'] as String? ?? 'pending',
      paymentMethod: json['paymentMethod'] as String? ?? 'cash_on_delivery',
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0.0,
      discount: (json['discount'] as num?)?.toDouble() ?? 0.0,
      tax: (json['tax'] as num?)?.toDouble() ?? 0.0,
      shipping: (json['shippingFee'] as num?)?.toDouble() ?? (json['shipping'] as num?)?.toDouble() ?? 0.0,
      total: (json['total'] as num?)?.toDouble() ?? 0.0,
      trackingNumber: json['trackingNumber'] as String?,
      notes: json['notes'] as String?,
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'orderNumber': orderNumber,
      'items': items.map((item) => item.toJson()).toList(),
      'shippingAddress': shippingAddress?.toJson(),
      'status': status.name,
      'paymentStatus': paymentStatus,
      'paymentMethod': paymentMethod,
      'subtotal': subtotal,
      'discount': discount,
      'tax': tax,
      'shipping': shipping,
      'total': total,
      'trackingNumber': trackingNumber,
      'notes': notes,
      'createdAt': createdAt.toIso8601String(),
    };
  }

  OrderModel copyWith({
    String? id,
    String? orderNumber,
    List<OrderItem>? items,
    AddressModel? shippingAddress,
    OrderStatus? status,
    String? paymentStatus,
    String? paymentMethod,
    double? subtotal,
    double? discount,
    double? tax,
    double? shipping,
    double? total,
    String? trackingNumber,
    String? notes,
    DateTime? createdAt,
  }) {
    return OrderModel(
      id: id ?? this.id,
      orderNumber: orderNumber ?? this.orderNumber,
      items: items ?? this.items,
      shippingAddress: shippingAddress ?? this.shippingAddress,
      status: status ?? this.status,
      paymentStatus: paymentStatus ?? this.paymentStatus,
      paymentMethod: paymentMethod ?? this.paymentMethod,
      subtotal: subtotal ?? this.subtotal,
      discount: discount ?? this.discount,
      tax: tax ?? this.tax,
      shipping: shipping ?? this.shipping,
      total: total ?? this.total,
      trackingNumber: trackingNumber ?? this.trackingNumber,
      notes: notes ?? this.notes,
      createdAt: createdAt ?? this.createdAt,
    );
  }

  @override
  String toString() {
    return 'OrderModel(id: $id, orderNumber: $orderNumber, status: ${status.displayName}, total: $total)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is OrderModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
