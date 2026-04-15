class CategoryModel {
  final String id;
  final String name;
  final String slug;
  final String? description;
  final String? image;
  final String? parentId;
  final int productCount;
  final List<CategoryModel> children;

  const CategoryModel({
    required this.id,
    required this.name,
    required this.slug,
    this.description,
    this.image,
    this.parentId,
    this.productCount = 0,
    this.children = const [],
  });

  factory CategoryModel.fromJson(Map<String, dynamic> json) {
    return CategoryModel(
      id: (json['id'] ?? json['_id'])?.toString() ?? '',
      name: _localizedString(json['name']),
      slug: _localizedString(json['slug']),
      description: _localizedStringOrNull(json['description']),
      image: json['image'] as String?,
      parentId: (json['parentId'] ?? json['parent'])?.toString(),
      productCount: (json['productCount'] as num?)?.toInt() ?? 0,
      children: json['children'] != null
          ? (json['children'] as List<dynamic>)
              .map((child) =>
                  CategoryModel.fromJson(child as Map<String, dynamic>))
              .toList()
          : [],
    );
  }

  static String _localizedString(dynamic value, [String locale = 'en']) {
    if (value is String) return value;
    if (value is Map) return (value[locale] ?? value['en'] ?? '').toString();
    return '';
  }

  static String? _localizedStringOrNull(dynamic value, [String locale = 'en']) {
    if (value == null) return null;
    if (value is String) return value;
    if (value is Map) return (value[locale] ?? value['en'])?.toString();
    return null;
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'slug': slug,
      'description': description,
      'image': image,
      'parentId': parentId,
      'productCount': productCount,
      'children': children.map((child) => child.toJson()).toList(),
    };
  }

  CategoryModel copyWith({
    String? id,
    String? name,
    String? slug,
    String? description,
    String? image,
    String? parentId,
    int? productCount,
    List<CategoryModel>? children,
  }) {
    return CategoryModel(
      id: id ?? this.id,
      name: name ?? this.name,
      slug: slug ?? this.slug,
      description: description ?? this.description,
      image: image ?? this.image,
      parentId: parentId ?? this.parentId,
      productCount: productCount ?? this.productCount,
      children: children ?? this.children,
    );
  }

  @override
  String toString() {
    return 'CategoryModel(id: $id, name: $name, slug: $slug)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is CategoryModel && other.id == id;
  }

  @override
  int get hashCode => id.hashCode;
}
