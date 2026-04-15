import 'package:b2c_mobile_app/config/api_config.dart';
import 'category_model.dart';

class VariantOption {
  final String name;
  final String value;
  final double priceModifier;

  const VariantOption({
    required this.name,
    required this.value,
    this.priceModifier = 0.0,
  });

  factory VariantOption.fromJson(Map<String, dynamic> json) {
    return VariantOption(
      name: json['name'] as String,
      value: json['value'] as String,
      priceModifier: (json['priceModifier'] as num?)?.toDouble() ?? 0.0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'value': value,
      'priceModifier': priceModifier,
    };
  }

  VariantOption copyWith({
    String? name,
    String? value,
    double? priceModifier,
  }) {
    return VariantOption(
      name: name ?? this.name,
      value: value ?? this.value,
      priceModifier: priceModifier ?? this.priceModifier,
    );
  }

  @override
  String toString() {
    return 'VariantOption(name: $name, value: $value, priceModifier: $priceModifier)';
  }
}

class ProductVariant {
  final String id;
  final String name;
  final List<VariantOption> options;

  const ProductVariant({
    required this.id,
    required this.name,
    this.options = const [],
  });

  factory ProductVariant.fromJson(Map<String, dynamic> json) {
    return ProductVariant(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      name: ProductModel._localizedString(json['name']),
      options: json['options'] != null
          ? (json['options'] as List<dynamic>)
              .map((option) =>
                  VariantOption.fromJson(option as Map<String, dynamic>))
              .toList()
          : [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'options': options.map((option) => option.toJson()).toList(),
    };
  }

  ProductVariant copyWith({
    String? id,
    String? name,
    List<VariantOption>? options,
  }) {
    return ProductVariant(
      id: id ?? this.id,
      name: name ?? this.name,
      options: options ?? this.options,
    );
  }

  @override
  String toString() {
    return 'ProductVariant(id: $id, name: $name, options: $options)';
  }
}

class ProductModel {
  final String id;
  final String name;
  final String slug;
  final String description;
  final double price;
  final double? compareAtPrice;
  final List<String> images;
  final CategoryModel? category;
  final int stock;
  final double rating;
  final int reviewCount;
  final bool isFeatured;
  final bool isDeal;
  final DateTime? dealEndsAt;
  final List<ProductVariant> variants;
  final DateTime createdAt;

  const ProductModel({
    required this.id,
    required this.name,
    required this.slug,
    required this.description,
    required this.price,
    this.compareAtPrice,
    this.images = const [],
    this.category,
    this.stock = 0,
    this.rating = 0.0,
    this.reviewCount = 0,
    this.isFeatured = false,
    this.isDeal = false,
    this.dealEndsAt,
    this.variants = const [],
    required this.createdAt,
  });

  bool get isInStock => stock > 0;

  bool get isOnSale => compareAtPrice != null && compareAtPrice! > price;

  double get discountPercentage {
    if (!isOnSale) return 0.0;
    return ((compareAtPrice! - price) / compareAtPrice! * 100)
        .roundToDouble();
  }

  String get primaryImage => images.isNotEmpty ? images.first : '';

  factory ProductModel.fromJson(Map<String, dynamic> json) {
    return ProductModel(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      name: _localizedString(json['name']),
      slug: _localizedString(json['slug']),
      description: _localizedString(json['description']),
      price: _toDouble(json['basePrice'] ?? json['price']),
      compareAtPrice: _toDoubleOrNull(json['salePrice'] ?? json['compareAtPrice']),
      images: _extractImageUrls(json['images']),
      category: json['category'] is Map<String, dynamic>
          ? CategoryModel.fromJson(json['category'] as Map<String, dynamic>)
          : null,
      stock: json['stockQuantity'] as int? ?? json['stock'] as int? ?? 0,
      rating: _toDouble(json['averageRating'] ?? json['rating'] ?? 0),
      reviewCount: json['totalReviews'] as int? ?? json['reviewCount'] as int? ?? 0,
      isFeatured: json['isFeatured'] as bool? ?? false,
      isDeal: (json['salePrice'] != null && json['salePrice'] > 0) || (json['isDeal'] as bool? ?? false),
      dealEndsAt: json['dealEndsAt'] != null ? DateTime.tryParse(json['dealEndsAt'].toString()) : null,
      variants: _parseVariants(json['variants']),
      createdAt: DateTime.tryParse(json['createdAt']?.toString() ?? '') ?? DateTime.now(),
    );
  }

  /// Extracts a localized string — handles both "name": "text" and "name": { "en": "text", "ar": "..." }
  static String _localizedString(dynamic value, [String locale = 'en']) {
    if (value is String) return value;
    if (value is Map) return (value[locale] ?? value['en'] ?? '').toString();
    return '';
  }

  static double _toDouble(dynamic value) => (value is num) ? value.toDouble() : 0.0;
  static double? _toDoubleOrNull(dynamic value) => (value is num) ? value.toDouble() : null;

  /// Extracts URLs from either ["url1"] or [{ url: "url1", ... }]
  /// and resolves relative paths to full URLs.
  static List<String> _extractImageUrls(dynamic images) {
    if (images == null || images is! List) return [];
    return images.map((img) {
      String url = '';
      if (img is String) {
        url = img;
      } else if (img is Map) {
        url = (img['url'] ?? '').toString();
      }
      if (url.isEmpty) return '';
      return ApiConfig.resolveImageUrl(url);
    }).where((url) => url.isNotEmpty).toList().cast<String>();
  }

  /// Safely parses variants — handles both populated objects and ObjectId strings
  static List<ProductVariant> _parseVariants(dynamic variants) {
    if (variants == null || variants is! List) return [];
    return variants
        .whereType<Map<String, dynamic>>()
        .map((v) => ProductVariant.fromJson(v))
        .toList();
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'slug': slug,
      'description': description,
      'price': price,
      'compareAtPrice': compareAtPrice,
      'images': images,
      'category': category?.toJson(),
      'stock': stock,
      'rating': rating,
      'reviewCount': reviewCount,
      'isFeatured': isFeatured,
      'isDeal': isDeal,
      'dealEndsAt': dealEndsAt?.toIso8601String(),
      'variants': variants.map((variant) => variant.toJson()).toList(),
      'createdAt': createdAt.toIso8601String(),
    };
  }

  ProductModel copyWith({
    String? id,
    String? name,
    String? slug,
    String? description,
    double? price,
    double? compareAtPrice,
    List<String>? images,
    CategoryModel? category,
    int? stock,
    double? rating,
    int? reviewCount,
    bool? isFeatured,
    bool? isDeal,
    DateTime? dealEndsAt,
    List<ProductVariant>? variants,
    DateTime? createdAt,
  }) {
    return ProductModel(
      id: id ?? this.id,
      name: name ?? this.name,
      slug: slug ?? this.slug,
      description: description ?? this.description,
      price: price ?? this.price,
      compareAtPrice: compareAtPrice ?? this.compareAtPrice,
      images: images ?? this.images,
      category: category ?? this.category,
      stock: stock ?? this.stock,
      rating: rating ?? this.rating,
      reviewCount: reviewCount ?? this.reviewCount,
      isFeatured: isFeatured ?? this.isFeatured,
      isDeal: isDeal ?? this.isDeal,
      dealEndsAt: dealEndsAt ?? this.dealEndsAt,
      variants: variants ?? this.variants,
      createdAt: createdAt ?? this.createdAt,
    );
  }

  @override
  String toString() {
    return 'ProductModel(id: $id, name: $name, price: $price)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is ProductModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
