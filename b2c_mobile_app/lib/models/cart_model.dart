import 'product_model.dart';

class CartItem {
  final String id;
  final ProductModel product;
  final int quantity;
  final ProductVariant? variant;
  final double price;
  final double total;

  const CartItem({
    required this.id,
    required this.product,
    required this.quantity,
    this.variant,
    required this.price,
    required this.total,
  });

  factory CartItem.fromJson(Map<String, dynamic> json) {
    final quantity = json['quantity'] as int;
    final price = (json['price'] as num).toDouble();
    return CartItem(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      product: ProductModel.fromJson(json['product'] as Map<String, dynamic>),
      quantity: quantity,
      variant: json['variant'] != null && json['variant'] is Map<String, dynamic>
          ? ProductVariant.fromJson(json['variant'] as Map<String, dynamic>)
          : null,
      price: price,
      total: (json['total'] as num?)?.toDouble() ?? (price * quantity),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'product': product.toJson(),
      'quantity': quantity,
      'variant': variant?.toJson(),
      'price': price,
      'total': total,
    };
  }

  CartItem copyWith({
    String? id,
    ProductModel? product,
    int? quantity,
    ProductVariant? variant,
    double? price,
    double? total,
  }) {
    return CartItem(
      id: id ?? this.id,
      product: product ?? this.product,
      quantity: quantity ?? this.quantity,
      variant: variant ?? this.variant,
      price: price ?? this.price,
      total: total ?? this.total,
    );
  }

  @override
  String toString() {
    return 'CartItem(id: $id, product: ${product.name}, quantity: $quantity, total: $total)';
  }
}

class CartModel {
  final String id;
  final List<CartItem> items;
  final double subtotal;
  final double discount;
  final double tax;
  final double total;
  final String? coupon;

  const CartModel({
    required this.id,
    this.items = const [],
    this.subtotal = 0.0,
    this.discount = 0.0,
    this.tax = 0.0,
    this.total = 0.0,
    this.coupon,
  });

  int get itemCount => items.fold(0, (sum, item) => sum + item.quantity);

  bool get isEmpty => items.isEmpty;

  bool get isNotEmpty => items.isNotEmpty;

  factory CartModel.fromJson(Map<String, dynamic> json) {
    return CartModel(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      items: json['items'] != null
          ? (json['items'] as List<dynamic>)
              .map((item) => CartItem.fromJson(item as Map<String, dynamic>))
              .toList()
          : [],
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0.0,
      discount: (json['discount'] as num?)?.toDouble() ?? 0.0,
      tax: (json['tax'] as num?)?.toDouble() ?? 0.0,
      total: (json['total'] as num?)?.toDouble() ?? 0.0,
      coupon: json['coupon'] is Map<String, dynamic>
          ? (json['coupon'] as Map<String, dynamic>)['code'] as String?
          : json['coupon'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'items': items.map((item) => item.toJson()).toList(),
      'subtotal': subtotal,
      'discount': discount,
      'tax': tax,
      'total': total,
      'coupon': coupon,
    };
  }

  CartModel copyWith({
    String? id,
    List<CartItem>? items,
    double? subtotal,
    double? discount,
    double? tax,
    double? total,
    String? coupon,
  }) {
    return CartModel(
      id: id ?? this.id,
      items: items ?? this.items,
      subtotal: subtotal ?? this.subtotal,
      discount: discount ?? this.discount,
      tax: tax ?? this.tax,
      total: total ?? this.total,
      coupon: coupon ?? this.coupon,
    );
  }

  @override
  String toString() {
    return 'CartModel(id: $id, items: ${items.length}, total: $total)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is CartModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
